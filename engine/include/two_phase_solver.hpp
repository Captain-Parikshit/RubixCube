#pragma once
#include "phase_search.hpp"
#include "phase_two.hpp"
namespace cubemind {
inline Result phaseTwoSearch(const Cube& cube,const Cube::State& start,const PhaseTwoPruning& tables,Limits lim={}){
 using Clock=std::chrono::steady_clock;
 auto begin=Clock::now();Result r;std::vector<int> path;
 auto elapsed=[&](){return std::chrono::duration<double,std::milli>(Clock::now()-begin).count();};
 auto finish=[&](const char* status){r.status=status;r.ms=elapsed();return r;};
 auto goal=phaseCoordinates(cube,cube.initial()),c=phaseCoordinates(cube,start);
 if(c.twist!=goal.twist||c.flip!=goal.flip||c.slice!=goal.slice)return finish("invalid");
 auto moves=phaseTwoMoves();auto initial=phaseTwoCoordinates(cube,start);
 size_t bound=tables.lowerBound(initial),nextBound;
 constexpr size_t inf=std::numeric_limits<size_t>::max();
 auto visit=[&](auto&& self,const Permutations& p,size_t depth,int lastFace)->int{
  if(elapsed()>=lim.milliseconds)return 1;
  if(r.visited>=lim.nodes)return 2;
  ++r.visited;size_t h=tables.lowerBound(p),score=depth+h;
  if(score>bound){nextBound=std::min(nextBound,score);return 3;}
  if(h==0){r.moves=path;return 0;}
  if(depth>=lim.depth){nextBound=std::min(nextBound,depth+1);return 3;}
  ++r.expanded;
  for(size_t j=0;j<moves.size();++j){
   int m=moves[j],face=m/3;
   if(face==lastFace||(lastFace>=0&&face/2==lastFace/2&&face<lastFace))continue;
   Permutations next=p;
   for(int g=0;g<3;++g)for(size_t i=0;i<p.values[g].size();++i)next.values[g][i]=p.values[g][tables.transitions[g][j][i]];
   path.push_back(m);int code=self(self,next,depth+1,face);path.pop_back();
   if(code<=2)return code;
  }
  return 3;
 };
 if(!lim.nodes)return finish("node_limit");
 while(bound<=lim.depth){
  nextBound=inf;int code=visit(visit,initial,0,-1);
  if(code==0){auto s=start;for(int m:r.moves)s=cube.apply(s,m);if(!cube.solved(s)){r.moves.clear();return finish("invalid");}return finish("solved");}
  if(code==1)return finish("timeout");
  if(code==2)return finish("node_limit");
  if(nextBound==inf)return finish("exhausted");
  bound=nextBound;
 }
 return finish("depth_limit");
}
// Baseline sequential two-phase solver: first subgroup path, then restricted search.
// Not a full multi-candidate Kociemba implementation.
inline Result twoPhaseSolve(const Cube& cube,const Cube::State& start,const PhasePruning& first,const PhaseTwoPruning& second,Limits lim={}){
 if(cube.size!=3){Result r;r.status="invalid";return r;}
 auto a=phaseOneSearch(cube,start,first,lim);
 if(a.status!="solved")return a;
 auto state=start;for(int m:a.moves)state=cube.apply(state,m);
 if(cube.solved(state))return a;
 if(a.visited>=lim.nodes){a.status="node_limit";a.moves.clear();return a;}
 if(a.ms>=lim.milliseconds){a.status="timeout";a.moves.clear();return a;}
 auto b=phaseTwoSearch(cube,state,second,{lim.nodes-a.visited,lim.depth-a.moves.size(),lim.milliseconds-a.ms});
 b.visited+=a.visited;b.expanded+=a.expanded;b.ms+=a.ms;
 if(b.status=="solved")b.moves.insert(b.moves.begin(),a.moves.begin(),a.moves.end());
 return b;
}
}
