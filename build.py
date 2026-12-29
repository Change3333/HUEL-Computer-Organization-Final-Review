"""Build a self-contained course reader from the instructor scope and the teaching text."""
import argparse, hashlib, json, re
from pathlib import Path

ROOT=Path(__file__).resolve().parent
SRC=ROOT/'src'
PRIVATE=False
FILES=(ROOT/'docs/index.html', ROOT/'dist/HUEL-CO-Review.html')

def read(file):
    return (SRC/file).read_text('utf-8-sig').replace('\r\n','\n')

def check(ok,problem):
    if not ok: raise ValueError(problem)

def material():
    source=json.loads(read('data.json'))
    lessons=json.loads(read('lessons.json'))
    bycode={r['code']:r for r in lessons}
    guide=source['guide']
    check(len(guide)==len(bycode)==len(lessons)==44,'Lesson count')
    check(len({x for g in guide for x in g.get('models',[])})==15,'Book examples')
    check([g['code'] for g in guide]==list(bycode),'Stable lesson identities')
    for g in guide:
        code=g['code']
        l=bycode[code]
        check(g['ch']==int(code[0]) and len(l['parts'])>=2 and len(l['reason'])>24 and l['target']>=17,code)
        check(g['ans'] in range(3) and len(set(g['opts']))==3,code)
        ex=l['ex']
        check(len(ex['reason'])>20 and (('value' in ex and ex['value']) or len(set(ex['opts']))==3 and ex['ans'] in range(3)),code)
        check(not (set(g)&set(l)-{'code','title','reason','lead'}),f'Unexpected collision {code}')
        g.update(l)
        for k in ['where','leadOld','pg']:g.pop(k,None)
        g['where']=l['src']
        example=g.pop('walkthrough')
        g['question'],g['steps']=example['prompt'],example['lines']
        check(len(g['review'])==4 and g['question'],code)
        if code!='11':
            check(len(g['steps'])>=4 and len(g['compare'])>=4 and g['play'] and g['aim'],code)
            check(all(len(row)==5 for row in g['compare'][1:]),code)
            check(all(len(row)>=2 for row in g['steps']),code)
            check(all(4<=int(row[1])<=336 for row in g['parts']),code)
    # Keep old identifiers and grading information so saved work still opens.
    def project(items,names):
        return [{k:v for k,v in x.items() if k in names} for x in items]
    data={k:source[k] for k in ['guide','finals','mix']}
    data['lessons']=project(source['lessons'],('id','ch','title','question','fill'))
    data['chapters']=project(source['chapters'],('num','title','short'))
    data['models']=[[row[0]] for row in source['models']]
    data['bank']={k:{name:v for name,v in q.items() if name in ('opts','a','kind','lesson','exact','suffix','label','ch')} for k,q in source['bank'].items()}
    if not PRIVATE:
        # Preserve grading keys for old backups without shipping retired choice labels.
        for q in data['bank'].values():
            q.pop('label',None)
            if 'opts' in q:
                q['opts']=dict.fromkeys(q['opts'],1)
    data['books']=json.loads(read('editions.json'))
    data['private']=PRIVATE
    text=json.dumps(data['guide'],ensure_ascii=False)
    check(not any(w in text for w in ('先猜','猜一个','整节跳过','冲刺','第几天','不考','15 天','9.5.2','3.3.5','4.2.4','6.6.4','硬布线','汉字编码')),'Check chapter scope')
    return data

def render():
    data=material()
    scripts=['core','records','scenes','hardware','tutorial','reader']
    styles=['reader','hardware','tutorial']
    if PRIVATE:
        scripts[1:1]=['sync-crypto','sync-model','sync','sync-ui','archive']
        styles+=['sync','archive']
    code='\n;\n'.join(read(n+'.js') for n in scripts)
    if PRIVATE:
        qr=ROOT/'node_modules/qrcode-generator/dist/qrcode.js'
        check(qr.is_file(),'Run npm ci for the local QR encoder')
        code=qr.read_text('utf-8-sig').replace('\r\n','\n')+'\n;\n'+code
    check('</script' not in code.lower(),'Inline script end tag')
    css='\n'.join(read(n+'.css') for n in styles)
    payload=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
    html=read('index.html')
    for key,content in [('STYLE',css),('DATA',payload),('CODE',code),('LICENSE',(ROOT/'LICENSE').read_text('utf-8-sig').replace('\r\n','\n'))]:
        key='/*'+key+'*/'
        check(html.count(key)==1,key)
        html=html.replace(key,content)
    check(not re.search(r"""<(script|link|img|iframe)\b[^>]*?(src|href)\s*=\s*['"]https?://""",html,re.I),'Unexpected network dependency')
    check(not re.search(r'file:/{2,}|[A-Za-z]:[/\\](Users|download)',html,re.I),'No local paths')
    return html.encode('utf-8')

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--check',action='store_true')
    args=ap.parse_args()
    result=render()
    for file in FILES:
        if args.check:check(file.read_bytes()==result,'Rebuild first')
        else:
            file.parent.mkdir(exist_ok=True)
            file.write_bytes(result)
    print('9 chapters, 44 guided lessons, 15 examples, 88 questions',len(result),hashlib.sha256(result).hexdigest()[:12])
