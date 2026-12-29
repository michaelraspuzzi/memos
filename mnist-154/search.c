/* Look for a 57-byte key using training images only. Simulated annealing on 12,000
   training images, then a greedy polish on all 60,000. The test set is scored once, at the end.
   Run reproduce.py first (it writes the .bin inputs), then:
     cc -O3 -ffast-math search.c -o search && ./search 57 1 55     (key length, seed, seconds) */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <time.h>
#include <math.h>
#define N 60000
#define T 10000
static float A[N][57],B[T][57],W[128][10]; static int ya[N],yb[T];
static float S[N][16],C[57][N]; static int K; static uint64_t rs;
static uint64_t rnd(){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return rs;}
static void rd(const char*f,void*p,size_t n){FILE*h=fopen(f,"rb");if(!h||fread(p,1,n,h)!=n)exit(1);fclose(h);}
static double now(){struct timespec t;clock_gettime(CLOCK_MONOTONIC,&t);return t.tv_sec+t.tv_nsec*1e-9;}
static void build(unsigned char*k){memset(S,0,sizeof S);for(int i=0;i<N;i++)for(int j=0;j<K;j++)for(int d=0;d<10;d++)S[i][d]+=A[i][j]*W[k[j]][d];}
static int evl(int j,const float*dw,int n){int ok=0;for(int i=0;i<n;i++){float f=C[j][i],v[10];for(int d=0;d<10;d++)v[d]=S[i][d]+f*dw[d];
  float t=v[ya[i]];int b=1;for(int d=0;d<10;d++)b&=(v[d]>=t);ok+=b;}return ok;}
int main(int c,char**a){K=atoi(a[1]);rs=atoi(a[2])*7919ULL+12345;double lim=atof(a[3]);
 rd("A.bin",A,sizeof A);rd("B.bin",B,sizeof B);rd("ya.bin",ya,sizeof ya);rd("yb.bin",yb,sizeof yb);
 for(int i=0;i<N;i++)for(int j=0;j<57;j++)C[j][i]=A[i][j];
 for(int b=0;b<128;b++){uint64_t p=1;for(int e=1;e<=20;e++){p*=(uint64_t)b;if(e>=11)W[b][e-11]=(float)((double)(int64_t)p/9223372036854775808.0);}}
 for(int i=0;i<30;i++)rnd();
 unsigned char al[96];int na=0;for(int b=32;b<127;b++)if(b!=34&&b!=92)al[na++]=b;
 unsigned char k[58]={0},best[58]={0};int bs=0;double t0=now();
 for(int j=0;j<K;j++)k[j]=al[rnd()%na];
 {int n=12000;double sl=lim*0.8;build(k);float z[10]={0};int cur=evl(0,z,n);long it=0;double fr=0;int pb=cur;memcpy(best,k,57);
  while(1){if(it%256==0){fr=(now()-t0)/sl;if(fr>=1)break;}if(it%200000==199999)build(k);it++;
   double Te=150*pow(0.8/150,fr);int j=rnd()%K,c2=al[rnd()%na];if(c2==k[j])continue;float dw[10];for(int d=0;d<10;d++)dw[d]=W[c2][d]-W[k[j]][d];
   int v=evl(j,dw,n);double u=(rnd()%1000003)/1000003.0;
   if(v>=cur||u<exp((v-cur)/Te)){for(int i=0;i<n;i++)for(int d=0;d<10;d++)S[i][d]+=C[j][i]*dw[d];k[j]=c2;cur=v;if(cur>pb){pb=cur;memcpy(best,k,57);}}}
  fprintf(stderr,"it=%ld sub=%.4f\n",it,pb/12000.);
  memcpy(k,best,57);build(k);cur=evl(0,z,N);int imp=1;
  while(imp&&now()-t0<lim){imp=0;for(int j=0;j<K&&now()-t0<lim;j++){int bc=-1,bv=cur;float dw[10];
    for(int u=0;u<na;u++){if(al[u]==k[j])continue;for(int d=0;d<10;d++)dw[d]=W[al[u]][d]-W[k[j]][d];if(evl(j,dw,6000)<cur*0.1-60)continue;int s=evl(j,dw,N);if(s>bv){bv=s;bc=al[u];}}
    if(bc>=0){for(int d=0;d<10;d++)dw[d]=W[bc][d]-W[k[j]][d];for(int i=0;i<N;i++)for(int d=0;d<10;d++)S[i][d]+=C[j][i]*dw[d];k[j]=bc;cur=bv;imp=1;}}}
  bs=cur;memcpy(best,k,57);}
 int ok=0;for(int i=0;i<T;i++){float v[10]={0};for(int j=0;j<K;j++)for(int d=0;d<10;d++)v[d]+=B[i][j]*W[best[j]][d];int m=0;for(int d=1;d<10;d++)if(v[d]<v[m])m=d;ok+=m==yb[i];}
 printf("K=%d seed=%s train=%.4f test=%.4f t=%.0fs key=%.*s\n",K,a[2],bs/60000.,ok/10000.,now()-t0,K,best);}
