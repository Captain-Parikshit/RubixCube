#pragma once
#include "search.hpp"
#include <unordered_set>
namespace cubemind {
template<class Model> Result iddfs(const Model& model,const typename Model::State& start,Limits lim={}){
 using Clock=std::chrono::steady_clock;
 auto begin=Clock::now();Result r;std::vector<int> path;
 std::unordered_set<std::string> ancestors;
 auto elapsed=[&](){return std::chrono::duration<double,std::milli>(Clock::now()-begin).count();};
 // Count every admitted visit, including repeated visits in later iterations.
 auto visit=[&](auto&& self,const typename Model::State& state,size_t remaining)->int{
  if(elapsed()>=lim.milliseconds)return 1;
  if(r.visited>=lim.nodes)return 2;
  ++r.visited;
  if(model.solved(state)){r.moves=path;return 0;}
  if(!remaining)return 3;
  ++r.expanded;bool cutoff=false;
  for(int move:model.moves(state)){
   if(elapsed()>=lim.milliseconds)return 1;
   auto next=model.apply(state,move);auto key=model.key(next);
   if(!ancestors.insert(key).second)continue;
   path.push_back(move);int code=self(self,next,remaining-1);
   path.pop_back();ancestors.erase(key);
   if(code<=2)return code;
   if(code==3)cutoff=true;
  }
  return cutoff?3:4;
 };
 ancestors.insert(model.key(start));
 for(size_t depth=0;depth<=lim.depth;++depth){
  int code=visit(visit,start,depth);
  if(code!=3||depth==lim.depth){r.status=code==0?"solved":code==1?"timeout":code==2?"node_limit":code==3?"depth_limit":"exhausted";break;}
 }
 r.ms=elapsed();return r;
}
}
