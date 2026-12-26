#!/usr/bin/env python3
"""Local CI experiment only. Does not publish or modify original photos."""
from pathlib import Path
from PIL import Image, ImageOps
import shutil,re,json
root=Path.cwd()
lab=Path('/tmp/forma-perf-root')
lab.mkdir(exist_ok=True)
originals=['assets/products/20176/25799-01-4f7ec866.jpeg','assets/products/20174/25765-01-00d17d50.jpeg']
mapping={}
for name in originals:
    src=root/name
    out=root/'assets'/'perf-lab'/ (src.stem+'-720.webp')
    out.parent.mkdir(exist_ok=True)
    with Image.open(src) as source:
        im=ImageOps.exif_transpose(source)
        icc=im.info.get('icc_profile')
        im=im.convert('RGB')
        im.thumbnail((720,720),Image.Resampling.LANCZOS)
        im.save(out,'WEBP',quality=85,method=6,**({'icc_profile':icc} if icc else {}))
    mapping[name]=str(out.relative_to(root))
    print(name,src.stat().st_size,'->',out.stat().st_size,im.size)
(lab/'original').symlink_to(root,target_is_directory=True)
for mode in ['thumbs','early']:
    d=lab/mode
    d.mkdir()
    for name in ['assets','data','journal']:
        (d/name).symlink_to(root/name,target_is_directory=True)
    for src in root.iterdir():
        if src.is_file():shutil.copyfile(src,d/src.name)
    v=(d/'variants.js').read_text()
    old='imageUrl(variant.primaryImage)'
    assert v.count(old)==1
    v=v.replace(old,'imageUrl((('+json.dumps(mapping)+')[variant.primaryImage] || variant.primaryImage))')
    (d/'variants.js').write_text(v)
    if mode=='early':
        html=(d/'index.html').read_text()
        version=re.search(r"\?catalog=([^']+)'",(d/'app.js').read_text()).group(1)
        preloads=['<link rel="preload" as="image" fetchpriority="high" href="'+x+'?catalog='+version+'">' for x in mapping.values()]
        # Test default first entry only. Deep link preload policy is outside this pilot.
        html=html.replace('</head>','\n'+'\n'.join(preloads)+'\n</head>',1)
        (d/'index.html').write_text(html)
