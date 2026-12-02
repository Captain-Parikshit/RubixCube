#pragma once
#include "cube.hpp"
#include <unordered_map>
#include <deque>
#include <algorithm>
namespace cubemind {
// Track all stickers of one uniquely colored corner cubie.
inline int cornerPattern(const Cube& cube,const Cube::State& state,int corner){
 int code=0;
 for(int axis=0;axis<3;++axis){
  int color=2*axis+((corner>>axis)&1);
  // Locate the cubie by checking the three colors at a corner position.
  if(axis==0){
   for(const auto& s:state){
    if(s.color!=color)continue;
    bool cornerPosition=true;for(int p:s.p)if(p!=0&&p!=cube.size-1)cornerPosition=false;
    if(!cornerPosition)continue;
    int mask=0;
    for(const auto& t:state)if(t.p==s.p)for(int a=0;a<3;++a)if(t.color==2*a+((corner>>a)&1))mask|=1<<a;
    if(mask!=7)continue;
    for(int a=0;a<3;++a)if(s.p[a]==cube.size-1)code|=1<<a;
    for(const auto& t:state)if(t.p==s.p){
     int f=0;while(f<3&&t.n[f]==0)++f;
     if(f==3)return -1;
     code|=(2*f+(t.n[f]<0))<<(3+3*(t.color/2));
    }
    return code;
   }
  }
 }
 return -1;
}
inline int pairPattern(const Cube& cube,const Cube::State& state,int pair){
 int a=cornerPattern(cube,state,2*pair),b=cornerPattern(cube,state,2*pair+1);
 return a<0||b<0?-1:a|(b<<12);
}
struct CornerPatterns{
 std::array<std::unordered_map<int,int>,4> distances;
 explicit CornerPatterns(int size){
  Cube cube(size);
  for(int pair=0;pair<4;++pair){
   auto& table=distances[pair];std::deque<Cube::State> queue;
   auto start=cube.initial();table.emplace(pairPattern(cube,start,pair),0);queue.push_back(std::move(start));
   while(!queue.empty()){
    auto state=std::move(queue.front());queue.pop_front();
    int d=table.at(pairPattern(cube,state,pair));
    for(int m:cube.moves(state)){
     auto next=cube.apply(state,m);int key=pairPattern(cube,next,pair);
     if(table.emplace(key,d+1).second)queue.push_back(std::move(next));
    }
   }
  }
 }
};
inline size_t patternHeuristic(const Cube& cube,const Cube::State& state){
 // Corner geometry is identical for both sizes; normalize positions through encoding.
 static const CornerPatterns tables(2);
 size_t h=0;
 for(int pair=0;pair<4;++pair){
  auto& table=tables.distances[pair];auto it=table.find(pairPattern(cube,state,pair));
  if(it!=table.end())h=std::max(h,size_t(it->second));
 }
 return h;
}
}
