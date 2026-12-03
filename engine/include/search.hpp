#pragma once
#include <algorithm>
#include <chrono>
#include <cstddef>
#include <deque>
#include <string>
#include <unordered_map>
#include <vector>
#include <type_traits>
#include <utility>
namespace cubemind {
struct Limits {size_t nodes=100000; size_t depth=8; double milliseconds=3000;};
struct Result {std::string status="exhausted"; std::vector<int> moves; size_t visited=0,expanded=0; double ms=0;};
template<class M,class=void> struct HasRedundant:std::false_type{};
template<class M> struct HasRedundant<M,std::void_t<decltype(std::declval<const M&>().redundant(0,0))>>:std::true_type{};
template<class Model> Result search(const Model& model,const typename Model::State& start,bool dfs,Limits lim={}){
 using State=typename Model::State;
 struct Node{State state;size_t parent;int move;size_t depth;};
 using Clock=std::chrono::steady_clock;auto begin=Clock::now();
 Result r;auto elapsed=[&](){return std::chrono::duration<double,std::milli>(Clock::now()-begin).count();};
 auto finish=[&](const char* status){r.status=status;r.ms=elapsed();return r;};
 if(!lim.nodes)return finish("node_limit");
 std::vector<Node> nodes;nodes.push_back({start,0,-1,0});
 std::deque<size_t> frontier{0};
 std::unordered_map<std::string,size_t> best;best.emplace(model.key(start),0);
 bool cutoff=false;r.visited=1;
 while(!frontier.empty()){
  if(elapsed()>=lim.milliseconds)return finish("timeout");
  size_t i=dfs?frontier.back():frontier.front();if(dfs)frontier.pop_back();else frontier.pop_front();
  Node current=nodes[i];
  if(best.at(model.key(current.state))<current.depth)continue;
  if(model.solved(current.state)){
   while(i){r.moves.push_back(nodes[i].move);i=nodes[i].parent;}
   std::reverse(r.moves.begin(),r.moves.end());return finish("solved");
  }
  if(current.depth>=lim.depth){cutoff=true;continue;}
  ++r.expanded;
  for(int move:model.moves(current.state)){
   if(elapsed()>=lim.milliseconds)return finish("timeout");
   if constexpr(HasRedundant<Model>::value){
    if(model.redundant(current.move,move))continue;
   }
   State next=model.apply(current.state,move);auto key=model.key(next);auto it=best.find(key);
   if(it!=best.end()&&it->second<=current.depth+1)continue;
   if(nodes.size()>=lim.nodes)return finish("node_limit");
   best[key]=current.depth+1;
   nodes.push_back({std::move(next),i,move,current.depth+1});frontier.push_back(nodes.size()-1);++r.visited;
   if(!dfs&&model.solved(nodes.back().state)){
    size_t j=nodes.size()-1;while(j){r.moves.push_back(nodes[j].move);j=nodes[j].parent;}
    std::reverse(r.moves.begin(),r.moves.end());return finish("solved");
   }
  }
 }
 return finish(cutoff?"depth_limit":"exhausted");
}
}
