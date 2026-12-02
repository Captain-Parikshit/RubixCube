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
 auto moves=phaseTwoMoves();auto initial=tables.encode(phaseTwoCoordinates(cube,start));
 size_t bound=tables.rankedBound(initial),nextBound;
 constexpr size_t inf=std::numeric_limits<size_t>::max();
 auto visit=[&](auto&& self,const PhaseTwoPruning::Ranked& p,size_t depth,int lastFace)->int{
  if(elapsed()>=lim.milliseconds)return 1;
  if(r.visited>=lim.nodes)return 2;
  ++r.visited;size_t h=tables.rankedBound(p),score=depth+h;
  if(score>bound){nextBound=std::min(nextBound,score);return 3;}
  if(p==PhaseTwoPruning::Ranked{0,0,0}){r.moves=path;return 0;}
  if(depth>=lim.depth){nextBound=std::min(nextBound,depth+1);return 3;}
  ++r.expanded;
  for(size_t j=0;j<moves.size();++j){
   int m=moves[j],face=m/3;
   if(face==lastFace||(lastFace>=0&&face/2==lastFace/2&&face<lastFace))continue;
   auto next=tables.advance(p,j);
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
// Explore multiple subgroup entries under one shared resource budget.
inline Result twoPhaseSolve(const Cube& cube,const Cube::State& start,const PhasePruning& first,const PhaseTwoPruning& second,Limits lim={}){
 using Clock=std::chrono::steady_clock;
 auto begin=Clock::now();Result r;std::vector<int> path;
 auto elapsed=[&](){return std::chrono::duration<double,std::milli>(Clock::now()-begin).count();};
 auto finish=[&](const char* status){r.status=status;r.ms=elapsed();return r;};
 if(cube.size!=3)return finish("invalid");
 if(!lim.nodes)return finish("node_limit");
 auto initial=first.encode(phaseCoordinates(cube,start));
 size_t maxFirst=std::min(size_t(12),lim.depth);
 size_t bound=first.indexedBound(initial);
 size_t candidates=0;bool candidateCutoff=false;
 auto visit=[&](auto&& self,const PhasePruning::Indexed& c,size_t depth,int lastFace)->int{
  if(elapsed()>=lim.milliseconds)return 1;
  if(r.visited>=lim.nodes)return 2;
  ++r.visited;
  if(depth+first.indexedBound(c)>bound)return 3;
  if(c==PhasePruning::Indexed{0,0,0}){
   auto state=start;for(int m:path)state=cube.apply(state,m);
   if(cube.solved(state)){r.moves=path;return 0;}
   // Limit each candidate so one difficult permutation cannot consume all nodes.
   size_t remaining=lim.nodes-r.visited;
   if(!remaining)return 2;
   ++candidates;
   // Give early candidates more room; preserve budget for alternative entries.
   size_t divisor=candidates<=2?3:candidates<=8?6:12;
   size_t allowance=std::min(remaining,std::max(size_t(1000),lim.nodes/divisor));
   auto q=phaseTwoSearch(cube,state,second,{allowance,lim.depth-depth,lim.milliseconds-elapsed()});
   r.visited+=q.visited;r.expanded+=q.expanded;
   if(q.status=="solved"){r.moves=path;r.moves.insert(r.moves.end(),q.moves.begin(),q.moves.end());return 0;}
   if(q.status=="timeout")return 1;
   if(q.status=="node_limit")candidateCutoff=true;
   if(r.visited>=lim.nodes)return 2;
  }
  if(depth==bound)return 3;
  ++r.expanded;
  for(int m=0;m<18;++m){
   int face=m/3;
   if(face==lastFace||(lastFace>=0&&face/2==lastFace/2&&face<lastFace))continue;
   path.push_back(m);int code=self(self,first.advance(c,m),depth+1,face);path.pop_back();
   if(code<=2)return code;
  }
  return 3;
 };
 for(;bound<=maxFirst;++bound){
  int code=visit(visit,initial,0,-1);
  if(code==0){auto state=start;for(int m:r.moves)state=cube.apply(state,m);if(!cube.solved(state)){r.moves.clear();return finish("invalid");}return finish("solved");}
  if(code==1)return finish("timeout");
  if(code==2)return finish("node_limit");
 }
 return finish(candidateCutoff?"node_limit":"depth_limit");
}
}
