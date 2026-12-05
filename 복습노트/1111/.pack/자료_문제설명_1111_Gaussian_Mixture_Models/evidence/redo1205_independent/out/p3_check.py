# Cross-check P3 with MML Example 6.4 parameters (from textbook ch.6, eq. 6.4x):
# 0.4 N([10,2], diag(1,1)) + 0.6 N([0,0], [[8.4,2],[2,1.7]])
import numpy as np
from scipy.stats import norm, multivariate_normal as mvn
w=[0.4,0.6]; m=[np.array([10,2]),np.array([0,0])]; S=[np.eye(2),np.array([[8.4,2],[2,1.7]])]
def nmodes(y):
    return int(np.sum((y[1:-1]>y[:-2])&(y[1:-1]>y[2:])))
x=np.linspace(-15,20,20001)
f1=sum(wi*norm.pdf(x,mi[0],np.sqrt(Si[0,0])) for wi,mi,Si in zip(w,m,S))
f2=sum(wi*norm.pdf(x,mi[1],np.sqrt(Si[1,1])) for wi,mi,Si in zip(w,m,S))
print("X1 marginal modes",nmodes(f1),"X2 marginal modes",nmodes(f2))
g=np.linspace(-12,15,541); h=np.linspace(-6,7,261); X,Y=np.meshgrid(g,h)
P=sum(wi*mvn(mi,Si).pdf(np.dstack([X,Y])) for wi,mi,Si in zip(w,m,S))
c=P[1:-1,1:-1]; loc=np.ones_like(c,bool)
for di in(-1,0,1):
  for dj in(-1,0,1):
    if di or dj: loc&=c>P[1+di:P.shape[0]-1+di,1+dj:P.shape[1]-1+dj]
print("joint local maxima",int(loc.sum()), [(g[j+1],h[i+1]) for i,j in zip(*np.where(loc))])
