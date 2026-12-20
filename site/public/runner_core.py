# -*- coding: utf-8 -*-
"""判题核心。在 Pyodide 里运行（也可在普通 CPython 里导入，用于出题时自测）。
超时由外层 worker 负责（超时就终止 worker），这里不处理死循环。"""
import sys, json, io, copy, traceback, linecache

def cmp_parts(mode):
    """close:0.1 表示绝对误差容差，其余比较方式不变。默认浮点容差 1e-5。"""
    if isinstance(mode, str) and mode.startswith("close"):
        return "exact", float(mode.split(":")[1])
    return mode, 1e-5

def eq(a, b, tol=1e-5):
    if isinstance(b, bool) or isinstance(a, bool):
        return isinstance(a, bool) and isinstance(b, bool) and a == b
    if isinstance(b, float) or isinstance(a, float):
        try: return abs(float(a) - float(b)) < tol
        except Exception: return False
    if isinstance(b, (list, tuple)):
        return isinstance(a, (list, tuple)) and len(a) == len(b) and all(eq(x, y, tol) for x, y in zip(a, b))
    if isinstance(b, dict):
        if "__raises__" in b or "__raises__" in (a if isinstance(a, dict) else {}):
            return a == b
        return isinstance(a, dict) and a.keys() == b.keys() and all(eq(a[k], b[k], tol) for k in b)
    return a == b

def norm(x, mode):
    if mode == "sorted": return sorted(x)
    if mode == "unordered": return sorted(sorted(i) for i in x)
    return x

def _normable(out, mode):
    if mode == "exact": return True
    try: norm(out, mode); return True
    except Exception: return False

def fmt_err(e):
    tb = traceback.extract_tb(e.__traceback__)
    lines = ["%s: %s" % (type(e).__name__, e)]
    for f in tb:
        if f.filename == "<solution>":
            lines.append("  第 %d 行: %s" % (f.lineno, (f.line or "").strip()))
    if isinstance(e, SyntaxError) and e.lineno:
        lines.append("  第 %s 行" % e.lineno)
    return "\n".join(lines)

_S = {}

def _exp_str(e):
    return ("抛出 " + e["__raises__"]) if isinstance(e, dict) and "__raises__" in e else repr(e)

def begin(code, cmp, cases_json):
    """编译用户代码。返回 JSON：{compile_error, meta:[{input,expected}...]}"""
    sys.setrecursionlimit(1000)
    cases = json.loads(cases_json)
    _S.clear(); _S.update(cmp=cmp, cases=cases, fn=None)
    linecache.cache["<solution>"] = (len(code), None, code.splitlines(True), "<solution>")  # 让报错能显示出错那一行的源码
    g = {"__name__": "__solution__"}
    try:
        exec(compile(code, "<solution>", "exec"), g)
    except BaseException as e:
        return json.dumps({"compile_error": fmt_err(e)})
    if not callable(g.get("solve")):
        return json.dumps({"compile_error": "没有找到函数 solve。请保持 def solve(...): 这一行的名字不变。"})
    _S["fn"] = g["solve"]
    meta = [{"input": ", ".join(repr(a) for a in c["args"]), "expected": _exp_str(c["expected"])} for c in cases]
    return json.dumps({"compile_error": None, "meta": meta})

def run_case(i):
    c, mode, fn = _S["cases"][i], _S["cmp"], _S["fn"]
    args = copy.deepcopy(c["args"])
    item = {"status": "ok", "stdout": "", "actual": None, "error": None}
    buf = Limited(); real = sys.stdout; sys.stdout = buf
    try:
        out = fn(*args)
        exp = c["expected"]
        if isinstance(exp, dict) and "__raises__" in exp:
            item["status"] = "wa"; item["actual"] = repr(out)
        elif mode == "inplace":
            ok = out is args[0] and eq(exp,out)
            if not ok: item["status"] = "wa"
            item["actual"] = f"返回 {out!r}，原列表 {args[0]!r}"
        elif mode == "fibonacci" and exp:
            ok = fib_valid(args[0],out)
            if not ok: item["status"] = "wa"
            item["actual"] = repr(out)
        elif mode == "prefix0":   # 原地去重：看返回长度 + 前 k 个
            ok = isinstance(out, int) and not isinstance(out, bool) and out == len(exp) and list(args[0][:out]) == exp
            item["actual"] = "返回 %r，nums[:k] = %r" % (out, list(args[0][:out]) if isinstance(out, int) and out >= 0 else "?")
            if not ok: item["status"] = "wa"
        else:
            cmp_mode, tol = cmp_parts(mode)
            ok = (cmp_mode not in ("sorted","unordered") or isinstance(out,(list,tuple))) and eq(norm(out, cmp_mode), norm(exp, cmp_mode), tol) if _normable(out, cmp_mode) else False
            item["actual"] = repr(out)
            if not ok: item["status"] = "wa"
    except RecursionError as e:
        item["status"] = "re"; item["error"] = "RecursionError: 递归太深（是不是递归没有终止条件？）"
    except BaseException as e:
        exp = c["expected"]
        if isinstance(exp, dict) and "__raises__" in exp and type(e).__name__ == exp["__raises__"]:
            item["actual"] = "抛出 " + type(e).__name__
        else:
            item["status"] = "re"; item["error"] = fmt_err(e)
    finally:
        sys.stdout = real
    item["stdout"] = buf.getvalue()[:2000]
    return json.dumps(item)

class Limited(io.StringIO):
    def write(self, s):
        super().write(s[:max(0,4000-self.tell())])
        return len(s)

def fib_valid(s, seq):
    return (isinstance(seq,(list,tuple)) and len(seq)>=3 and
        all(type(n) is int and 0<=n<2**31 for n in seq) and
        ''.join(map(str,seq))==s and
        all(a+b==c for a,b,c in zip(seq,seq[1:],seq[2:])))

def execute(payload):
    import contextlib, reprlib
    d=json.loads(payload)
    buf=Limited()
    code=d['code']
    lines=code.splitlines()
    trace=[]
    def follow(f,event,arg):
        if f.f_code.co_filename!='<solution>':return
        if len(trace)<160 and event in ('line','return') and f.f_code.co_name!='<module>':
            vs={k:reprlib.repr(v) for k,v in list(f.f_locals.items())[:15] if not k.startswith('__') and not callable(v)}
            if event=='return':vs['返回']=reprlib.repr(arg)
            trace.append(dict(line=f.f_lineno,func=f.f_code.co_name,vars=vs))
        return follow if len(trace)<160 else None
    try:
        with contextlib.redirect_stdout(buf),contextlib.redirect_stderr(buf):
            if d['mode']=='try':
                linecache.cache["<solution>"]=(len(code),None,code.splitlines(True),"<solution>")
                exec(compile(code,'<solution>','exec'),{'__name__':'__main__'})
                return json.dumps(dict(stdout=buf.getvalue()))
            cases=json.loads(d['cases'])
            if d.get('custom'):
                a=json.loads(d['custom'])
                if not isinstance(a,list) or len(a)!=len(cases[0]['args']):
                    raise ValueError('参数应放在一个 JSON 数组里，参数个数应为 '+str(len(cases[0]['args'])))
                g={}
                exec(d['ref'],g)
                ac=copy.deepcopy(a)
                try:
                    exp=g['solve'](*ac)
                    if d['cmp']=='prefix0':exp=ac[0][:exp]
                except ValueError:
                    if d['n']!=505:raise
                    exp={'__raises__':'ValueError'}
                cases=[dict(args=a,expected=exp)]
            if d['mode']=='sample': cases=cases[:2]
            if d['mode']=='trace':
                cases=[cases[d.get('idx',0) if not d.get('custom') else 0]]
            b=json.loads(begin(code,d['cmp'],json.dumps(cases)))
            if b['compile_error']:return json.dumps(dict(error=b['compile_error']))
            result=[]
            for i in range(len(cases)):
                if d['mode']=='trace': sys.settrace(follow)
                try: c=json.loads(run_case(i))
                finally:sys.settrace(None)
                c.update(b['meta'][i])
                result.append(c)
            return json.dumps(dict(cases=result,trace=trace,passed=all(c['status']=='ok' for c in result),stdout=buf.getvalue()))
    except BaseException as e:
        return json.dumps(dict(error=fmt_err(e),stdout=buf.getvalue()))
