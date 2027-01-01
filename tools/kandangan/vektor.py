import numpy as np, math, json
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from skimage.morphology import skeletonize, disk, remove_small_objects
C=np.asarray(Image.open('peta.png')).astype(int); X0,Y0=map(int,open('asal.txt').read().split())
W=256*65536; px=lambda lo:(lo+180)/360*W
def py(la): s=math.radians(la); return (1-math.log(math.tan(s)+1/math.cos(s))/math.pi)/2*W
S=156543.03392*math.cos(math.radians(2.79))/65536
ox,oy=px(115.2659)-X0,py(-2.7863)-Y0
M=lambda c,r:((c+.5-ox)*S,(r+.5-oy)*S)
def dekat(c,t=14): return np.abs(C-np.array(c)).sum(2)<=t
trunk=dekat((249,178,156)); prim=dekat((252,214,164)); sec=dekat((246,250,191)); wh=dekat((255,255,255),4); liv=dekat((237,237,237),5)
air=dekat((170,211,223),12); bg=dekat((217,208,201),12)
H=C.shape[0]; 
wh[:3]=0
big=nd.binary_closing(trunk|prim|sec,disk(4)); 
# putih: buang pinggiran huruf
w1=nd.binary_closing(wh|liv,disk(2)); w1=nd.binary_opening(w1,disk(1)); 
jl=nd.binary_closing(big|w1,disk(2)); jl&=~nd.binary_opening(bg,disk(1)); 
jl=nd.binary_opening(jl,disk(1)); jl=remove_small_objects(jl,90); jl=~remove_small_objects(~jl,60)
np.save('jl.npy',jl)
if __name__=='__main__':
    print(C.shape,S,ox,oy,[int(m.sum()) for m in (trunk,prim,sec,wh,liv,air,bg)])
    o=np.full(C.shape,40,np.uint8); o[jl]=(200,200,200); o[air]=(60,120,220); o[bg]=(150,90,40); o[skeletonize(jl)]=(255,0,0)
    Image.fromarray(o).save('cek.png'); Image.fromarray(o[900:1900,1000:2200]).save('cek1.png')
