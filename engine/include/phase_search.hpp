#pragma once
#include "phase_coordinates.hpp"
#include "search.hpp"
#include <limits>
namespace cubemind {
inline Result phaseOneSearch(const Cube& cube,const Cube::State& start,const PhasePruning& tables,Limits lim={}){
 using Clock=std::chrono::steady_clock;
 auto begin=Clock::now();Result r;std::vector<int> path;
 auto elapsed=[&](){return std::chrono::duration<double,std::milli>(Clock::now()-begin).count();};
 auto finish=[&](const char* status){r.status=status;r.ms=elapsed();return r;};
 auto goal=phaseCoordinates(cube,cube.initial());
 size_t bound=tables.lowerBound(phaseCoordinates(cube,start)),nextBound;
 constexpr size_t inf=std::numeric_limits<size_t>::max();
 auto visit=[&](auto&& self,const Cube::State& state,size_t depth,int lastFace)->int{
  if(elapsed()>=lim.milliseconds)return 1;
  if(r.visited>=lim.nodes)return 2;
  ++r.visited;
  auto c=phaseCoordinates(cube,state);
  size_t score=depth+tables.lowerBound(c);
  if(score>bound){nextBound=std::min(nextBound,score);return 3;}
  if(c.twist==goal.twist&&c.flip==goal.flip&&c.slice==goal.slice){r.moves=path;return 0;}
  if(depth>=lim.depth){nextBound=std::min(nextBound,depth+1);return 3;}
  ++r.expanded;
  for(int m=0;m<18;++m){
   int face=m/3;
   if(face==lastFace)continue;
   if(lastFace>=0&&face/2==lastFace/2&&face<lastFace)continue;
   path.push_back(m);int code=self(self,cube.apply(state,m),depth+1,face);path.pop_back();
   if(code<=2)return code;
  }
  return 3;
 };
 if(!lim.nodes)return finish("node_limit");
 while(bound<=lim.depth){
  nextBound=inf;int code=visit(visit,start,0,-1);
  if(code==0)return finish("solved");
  if(code==1)return finish("timeout");
  if(code==2)return finish("node_limit");
  if(nextBound==inf)return finish("exhausted");
  bound=nextBound;
 }
 return finish("depth_limit");
}
}
