import {LITE,BARE} from './look.js';
const full=`
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s/.94;}
float crack(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z),r=g+h33(i+g)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
vec3 bump(vec3 n,vec3 p,float h){vec3 a=dFdx(p),b=dFdy(p),r=cross(b,n),s=cross(n,a);float d=dot(a,r);vec3 g=sign(d)*(dFdx(h)*r+dFdy(h)*s);return normalize(abs(d)*n-g);}`;

// a phone: fewer layers of noise, the nearest 8 cells for 27, and slopes read from neighbouring dots instead of worked out three times over
const near='float crack(vec3 p){p-=.5;vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int k=0;k<8;k++){vec3 g=vec3(k&1,(k>>1)&1,k>>2),r=g+h33(i+g)-.5-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}';
export const noise=LITE?full.replace('i<4;i++',BARE?'i<2;i++':'i<3;i++').replace('s/.94',BARE?'s/.75':'s/.875').replace(/float crack\(.*/,near):full;
