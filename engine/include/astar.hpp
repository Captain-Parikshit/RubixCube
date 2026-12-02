#pragma once
#include "search.hpp"
#include "pattern.hpp"
#include <queue>
#include <utility>
namespace cubemind {
// Each face turn can change the face membership of at most 4*size stickers.
template<class Model> size_t heuristic(const Model& model,const typename Model::State& state){
 size_t wrong=0;
 for(const auto& s:state)if(s.n[s.color/2]!=(s.color%2?-1:1))++wrong;
 size_t capacity=4*model.size;
 return std::max((wrong+capacity-1)/capacity,patternHeuristic(model,state));
}
template<class Model> Result astar(const Model& model,const typename Model::State& start,Limits lim={}){
 using State=typename Model::State;using Clock=std::chrono::steady_clock;
 struct Node{State state;size_t parent;int move;size_t depth;};
 using Entry=std::pair<size_t,size_t>;
 auto begin=Clock::now();Result r;
 auto elapsed=[&](){return std::chrono::duration<double,std::milli>(Clock::now()-begin).count();};
 auto finish=[&](const char* status){r.status=status;r.ms=elapsed();return r;};
 if(!lim.nodes)return finish("node_limit");
 std::vector<Node> nodes{{start,0,-1,0}};
 std::priority_queue<Entry,std::vector<Entry>,std::greater<Entry>> queue;
 queue.emplace(heuristic(model,start),0);
 std::unordered_map<std::string,size_t> best{{model.key(start),0}};
 r.visited=1;bool cutoff=false;
 while(!queue.empty()){
  if(elapsed()>=lim.milliseconds)return finish("timeout");
  auto i=queue.top().second;queue.pop();Node current=nodes[i];
  if(best.at(model.key(current.state))<current.depth)continue;
  if(model.solved(current.state)){
   while(i){r.moves.push_back(nodes[i].move);i=nodes[i].parent;}
   std::reverse(r.moves.begin(),r.moves.end());return finish("solved");
  }
  if(current.depth+heuristic(model,current.state)>lim.depth||current.depth>=lim.depth){cutoff=true;continue;}
  ++r.expanded;
  for(int move:model.moves(current.state)){
   if(elapsed()>=lim.milliseconds)return finish("timeout");
   auto next=model.apply(current.state,move);auto key=model.key(next);size_t depth=current.depth+1;
   auto it=best.find(key);if(it!=best.end()&&it->second<=depth)continue;
   size_t score=depth+heuristic(model,next);
   if(score>lim.depth){cutoff=true;continue;}
   if(r.visited>=lim.nodes)return finish("node_limit");
   best[key]=depth;nodes.push_back({std::move(next),i,move,depth});queue.emplace(score,nodes.size()-1);++r.visited;
  }
 }
 return finish(cutoff?"depth_limit":"exhausted");
}
}
