#pragma once
#include "cube.hpp"
#include <array>
#include <algorithm>
#include <deque>
#include <unordered_map>
namespace cubemind {
// Ordered face axes at a corner: Y first, then X/Z in consistent handedness.
inline std::array<int,3> cornerAxes(const std::array<int,3>& p){
 return ((p[0]==2)^(p[1]==2)^(p[2]==2))?std::array<int,3>{1,0,2}:std::array<int,3>{1,2,0};
}
struct PhaseCoordinates {int twist=0,flip=0,slice=0;};
inline PhaseCoordinates phaseCoordinates(const Cube& cube,const Cube::State& state){
 if(cube.size!=3)throw std::invalid_argument("phase coordinates require 3x3");
 PhaseCoordinates c;int edge=0;
 for(int x=0;x<3;++x)for(int y=0;y<3;++y)for(int z=0;z<3;++z){
  std::array<int,3> p{x,y,z};int boundary=(x!=1)+(y!=1)+(z!=1);
  if(boundary<2)continue;
  const Cube::Sticker *ud=nullptr,*fb=nullptr;
  for(const auto& s:state)if(s.p==p){if(s.color/2==1)ud=&s;if(s.color/2==2)fb=&s;}
  if(boundary==3){
   if(!ud)throw std::invalid_argument("invalid corner");
   auto axes=cornerAxes(p);int t=0;while(t<3&&ud->n[axes[t]]==0)++t;
   if(t==3)throw std::invalid_argument("invalid corner normal");
   c.twist=3*c.twist+t;
  }else{
   // Edge reference face: Y for U/D positions, Z for middle slice positions.
   const auto* ref=ud?ud:fb;if(!ref)throw std::invalid_argument("invalid edge");
   c.flip=2*c.flip+(ref->n[y!=1?1:2]==0);
   if(!ud)c.slice|=1<<edge;
   ++edge;
  }
 }
 return c;
}
struct PhasePruning {
 std::array<std::unordered_map<int,int>,3> distances;
 PhasePruning(){
  Cube cube(3);
  auto coord=[](PhaseCoordinates c,int i){return i==0?c.twist:i==1?c.flip:c.slice;};
  for(int i=0;i<3;++i){
   auto& table=distances[i];std::deque<Cube::State> queue;
   auto goal=cube.initial();table.emplace(coord(phaseCoordinates(cube,goal),i),0);queue.push_back(std::move(goal));
   while(!queue.empty()){
    auto state=std::move(queue.front());queue.pop_front();
    int d=table.at(coord(phaseCoordinates(cube,state),i));
    for(int m=0;m<18;++m){
     auto next=cube.apply(state,m);int key=coord(phaseCoordinates(cube,next),i);
     if(table.emplace(key,d+1).second)queue.push_back(std::move(next));
    }
   }
  }
 }
 size_t lowerBound(PhaseCoordinates c)const{
  size_t h=0;int keys[]={c.twist,c.flip,c.slice};
  for(int i=0;i<3;++i){auto it=distances[i].find(keys[i]);if(it!=distances[i].end())h=std::max(h,size_t(it->second));}
  return h;
 }
};
}
