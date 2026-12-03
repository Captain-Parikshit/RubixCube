#include "cube.hpp"
#include "search.hpp"
int main(){
 for(int size:{2,3}){
 cubemind::Cube cube(size);auto start=cube.initial();
 for(int f=0;f<6;++f){auto moved=cube.apply(start,f*3);if(cube.solved(moved))return 1;if(cube.key(cube.apply(moved,f*3+2))!=cube.key(start))return 2;
 auto four=start;for(int i=0;i<4;++i)four=cube.apply(four,f*3);if(cube.key(four)!=cube.key(start))return 3;}
 auto compact=cube.compact();
 auto mixed=start;
 for(int m:{0,7,14,2,10,17})mixed=cube.apply(mixed,m);
 for(int m=0;m<18;++m)if(compact.apply(cube.key(mixed),m)!=cube.key(cube.apply(mixed,m)))return 7;
 auto compactResult=cubemind::search(compact,cube.key(cube.apply(cube.apply(start,0),6)),false,{10000,2,5000});
 if(compactResult.status!="solved"||compactResult.moves.size()!=2)return 8;
 auto state=cube.apply(cube.apply(start,0),6);
 auto r=cubemind::search(cube,state,false,{10000,2,5000});
 if(r.status!="solved"||r.moves.size()!=2)return 4;
 for(int m:r.moves)state=cube.apply(state,m);if(!cube.solved(state))return 5;
 auto d=cubemind::search(cube,cube.apply(start,17),true,{10000,1,5000});if(d.status!="solved"||d.moves.size()!=1)return 6;
 }
}
