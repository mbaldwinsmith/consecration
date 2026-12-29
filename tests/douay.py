import re,zipfile,json,hashlib
from pathlib import Path
def archive(name,sha):
 path=Path(name)
 assert hashlib.sha256(path.read_bytes()).hexdigest()==sha
 return zipfile.ZipFile(path)
def clean(s):return ' '.join(s.split())
def xml(path):
 z=archive(path,'4381661519aa3cd2c89cd6b4b792d65dfdfe109caf87c0e4c72f68bd0ec72b96')
 raw=z.read('engDRA_usfx.xml').decode()
 data={}
 for key,line in re.findall(r'<v [^>]*bcv="([^"]+)" */>(.*?)<ve */>',raw,re.S):
  line=re.sub(r'<(f|x|fe)\b[^>]*>.*?</\1>','',line,flags=re.S)
  data[key]=clean(re.sub('<[^>]+>','',line).replace('&amp;','&'))
 return data
def usfm(path):
 z=archive(path,'4c9ae59cb9a7a606e574f407fda828089b2fa779b1d4c8fa0d6d9d7d057c7411')
 data={}
 for f in z.namelist():
  if not f.endswith('.usfm'):continue
  s=z.read(f).decode('utf-8-sig')
  b=re.search(r'\\id (\S+)',s)[1]
  for c,chap in re.findall(r'\\c (\d+)(.*?)(?=\\c \d+|\Z)',s,re.S):
   for v,line in re.findall(r'\\v (\d+)\s+(.*?)(?=\\v \d+|\Z)',chap,re.S):
    line=re.sub(r'\\(f|x|fe) .*?\\\1\*','',line,flags=re.S)
    line=re.sub(r'\\w ([^|]+)\|[^\\]*\\w\*',r'\1',line)
    data[f'{b}.{c}.{v}']=clean(re.sub(r'\\[a-z]+\d*\*?','',line))
 return data

BOOKS=dict(zip('Genesis Deuteronomy Joshua Psalm Proverbs Sirach Isaiah Lamentations Hosea Micah Matthew Mark Luke John Acts Romans Ephesians Philippians Colossians Hebrews James 1_John Revelation'.split(),
               'GEN DEU JOS PSA PRO SIR ISA LAM HOS MIC MAT MRK LUK JHN ACT ROM EPH PHP COL HEB JAS 1JN REV'.split(),strict=True))
BOOKS['1 John']=BOOKS.pop('1_John')
BOOKS.update({'1 Pet':'1PE','Ex':'EXO','Gen':'GEN','Is':'ISA','Jn':'JHN','Lk':'LUK','Mic':'MIC','Mk':'MRK','Mt':'MAT','2 Samuel':'2SA'})
# A label in this edition can contain only part of a familiar modern verse, or vice versa.
PSALMS={'contemporary/27':('130:1–2','131:1–2'),'joseph/20':('115:6','116:15'),
        'joseph/23':('127:1–3','128:1–3'),'joseph/25':('104:17–21','105:17–21'),
        'lite/25':('90:11','91:11'),'lite/31':('45:11','46:10'),
        'lite/32':('129:4–6','130:5–6')}
# Inclusive text anchors select short excerpts. No words supplied by the editor.
CLIPS={
 'contemporary/25':{'MIC.5.3':(None,'bring forth')},
 'contemporary/29':{'HEB.12.2':(None,'finisher of faith')},
 'joseph/15':{'HOS.11.1':('Israel was a child',None)},
 'joseph/28':{'JOS.24.15':('but as for me',None)},
 'lite/1':{'LUK.1.38':(None,'thy word.')},
 'lite/21':{'LUK.1.35':(None,'overshadow thee.')},
 'lite/23':{'DEU.30.19':('I have set',None)},
 'lite/28':{'JOS.24.15':('but as for me',None)},
 'lite/31':{'PSA.45.11':(None,'I am God')},
 'lite/32':{'PSA.129.4':('I have waited',None),'PSA.129.6':(None,'until night')}
}
def groups(ref):
    book,ranges=re.fullmatch(r'(.+?) (\d+:.*)',ref).groups()
    for section in ranges.split('; '):
        chapter,verses=section.split(':')
        for span in verses.split(', '):
            ends=list(map(int,re.split('[-–]',span)))
            yield [f'{BOOKS[book]}.{chapter}.{i}' for i in range(ends[0],ends[-1]+1)]
def verse(path,key,bible):
    line=bible[key]
    # The second half of this verse is missing from both electronic files.
    # Collated against https://www.drbo.org/chapter/21127.htm#3
    if key=='PSA.127.3':
        assert line.endswith('sides of thy house.')
        line+=' Thy children as olive plants, round about thy table.'
    start,end=CLIPS.get(path,{}).get(key,(None,None))
    if start: line=line[line.index(start):]
    if end: line=line[:line.index(end)+len(end)]
    return line
def passage(path,ref,bible):
    paragraphs=[]
    for group in groups(ref):
        for i in range(0,len(group),4):
            paragraphs.append(' '.join(verse(path,key,bible) for key in group[i:i+4]))
    return '\n\n'.join(paragraphs)
def entries():
    for f in sorted(Path('prayers').glob('*/day-*.json')):
        day=json.loads(f.read_text())
        for s in day['sections']:
            if s['type']=='scripture':
                yield f,f.parent.name+'/'+str(day['day']),s
def note(path,ref):
    text='Douay–Rheims American Edition (1899). English College, Douai. Public domain, courtesy of eBible.org.'
    if path in PSALMS:
        text+=' This edition follows Vulgate numbering. Corresponding passage in modern numbering: Psalm '+PSALMS[path][1]+'.'
    if path=='joseph/23': text+=' The closing line of verse 3 is supplied from the Douay–Rheims text at DRBO.org.'
    if path in CLIPS: text+=' Excerpt from '+ref+'.'
    if ', ' in ref: text+=' Only the indicated verses are included.'
    return text

if __name__=='__main__':
    import sys
    # Run from repo root with the two archives named in review/scripture.md.
    x=xml(sys.argv[1]);u=usfm(sys.argv[2])
    assert len(x)==35811 and x==u
    notes=json.loads(Path('data/scripture.json').read_text())
    keys=set()
    for f,path,s in entries():
        ref=s['reference']
        if path in PSALMS: assert ref=='Psalm '+PSALMS[path][0]
        assert passage(path,ref,x)==s['text'],path
        assert notes[path]==note(path,ref)
        keys.add(path)
    assert len(keys)==110 and keys==notes.keys()
    for ref,value in json.loads(Path('data/inline.json').read_text()).items():
        assert passage('',ref,x)==value,ref
    print('Both source archives agree on 35,811 verses. All 110 readings, notes and inline lookups verified.')
