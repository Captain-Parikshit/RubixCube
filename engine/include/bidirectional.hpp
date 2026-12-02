#pragma once
#include "search.hpp"
#include <utility>
namespace cubemind {
template<class Model> Result bidirectional(const Model& model,const typename Model::State& start,Limits lim={}){
 using State=typename Model::State;using Clock=std::chrono::steady_clock;
 struct Node{State state;size_t parent;int move;};
 struct Side{std::vector<Node> nodes;std::unordered_map<std::string,size_t> seen;std::vector<size_t> frontier;size_t depth=0;};
 auto begin=Clock::now();Result r;
 auto elapsed=[&](){return std::chrono::duration<double,std::milli>(Clock::now()-begin).count();};
 auto finish=[&](const char* status){r.status=status;r.ms=elapsed();return r;};
 if(!lim.nodes)return finish("node_limit");
 r.visited=1;if(model.solved(start))return finish("solved");
 if(!lim.depth)return finish("depth_limit");
 if(lim.nodes<2)return finish("node_limit");
 Side a,b;
 auto init=[&](Side& s,State state){s.seen.emplace(model.key(state),0);s.nodes.push_back({std::move(state),0,-1});s.frontier.push_back(0);};
 init(a,start);init(b,model.initial());r.visited=2;
 while(!a.frontier.empty()&&!b.frontier.empty()){
  if(elapsed()>=lim.milliseconds)return finish("timeout");
  if(a.depth+b.depth>=lim.depth)return finish("depth_limit");
  bool forward=a.frontier.size()<=b.frontier.size();
  Side& s=forward?a:b;Side& other=forward?b:a;
  std::vector<size_t> next;
  for(size_t i:s.frontier){
   ++r.expanded;
   for(int move:model.moves(s.nodes[i].state)){
    if(elapsed()>=lim.milliseconds)return finish("timeout");
    auto state=model.apply(s.nodes[i].state,move);auto key=model.key(state);
    if(s.seen.count(key))continue;
    if(r.visited>=lim.nodes)return finish("node_limit");
    size_t n=s.nodes.size();s.nodes.push_back({std::move(state),i,move});s.seen.emplace(key,n);next.push_back(n);++r.visited;
    auto hit=other.seen.find(key);
    if(hit!=other.seen.end()){
     size_t x=forward?n:hit->second,y=forward?hit->second:n;
     while(x){r.moves.push_back(a.nodes[x].move);x=a.nodes[x].parent;}
     std::reverse(r.moves.begin(),r.moves.end());
     while(y){int m=b.nodes[y].move;r.moves.push_back(m/3*3+2-m%3);y=b.nodes[y].parent;}
     return finish("solved");
    }
   }
  }
  s.frontier=std::move(next);++s.depth;
 }
 return finish("exhausted");
}
}
