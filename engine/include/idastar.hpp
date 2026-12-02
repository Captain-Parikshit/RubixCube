#pragma once
#include "astar.hpp"
#include <unordered_set>
#include <limits>
namespace cubemind {
template<class Model> Result idastar(const Model& model,const typename Model::State& start,Limits lim={}){
 using Clock=std::chrono::steady_clock;
 auto begin=Clock::now();Result r;std::vector<int> path;
 std::unordered_set<std::string> ancestors{model.key(start)};
 auto elapsed=[&](){return std::chrono::duration<double,std::milli>(Clock::now()-begin).count();};
 auto finish=[&](const char* status){r.status=status;r.ms=elapsed();return r;};
 size_t bound=heuristic(model,start),nextBound;
 constexpr size_t inf=std::numeric_limits<size_t>::max();
 auto visit=[&](auto&& self,const typename Model::State& state,size_t depth)->int{
  if(elapsed()>=lim.milliseconds)return 1;
  if(r.visited>=lim.nodes)return 2;
  ++r.visited;
  size_t score=depth+heuristic(model,state);
  if(score>bound){nextBound=std::min(nextBound,score);return 3;}
  if(model.solved(state)){r.moves=path;return 0;}
  if(depth>=lim.depth){nextBound=std::min(nextBound,depth+1);return 3;}
  ++r.expanded;
  for(int move:model.moves(state)){
   if(elapsed()>=lim.milliseconds)return 1;
   auto next=model.apply(state,move);auto key=model.key(next);
   if(!ancestors.insert(key).second)continue;
   path.push_back(move);int code=self(self,next,depth+1);
   path.pop_back();ancestors.erase(key);
   if(code<=2)return code;
  }
  return 3;
 };
 if(!lim.nodes)return finish("node_limit");
 while(bound<=lim.depth){
  nextBound=inf;
  int code=visit(visit,start,0);
  if(code==0)return finish("solved");
  if(code==1)return finish("timeout");
  if(code==2)return finish("node_limit");
  if(nextBound==inf)return finish("exhausted");
  bound=nextBound;
 }
 return finish("depth_limit");
}
}
