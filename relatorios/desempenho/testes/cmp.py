import sys,numpy as np
from PIL import Image
a,b,out=sys.argv[1],sys.argv[2],sys.argv[3] if len(sys.argv)>3 else None
A=np.asarray(Image.open(a).convert('RGB')).astype(int);B=np.asarray(Image.open(b).convert('RGB')).astype(int)
d=np.abs(A-B).max(axis=2);print(a.split('/')[-1],'pixels diff>24: %.2f%%'%((d>24).mean()*100),'mean %.2f'%d.mean())
if out:
  W=A.shape[1];im=Image.new('RGB',(W*2,A.shape[0]));im.paste(Image.open(a).convert('RGB'),(0,0));im.paste(Image.open(b).convert('RGB'),(W,0));im.save(out,quality=85)
