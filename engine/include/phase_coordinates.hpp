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
 std::array<std::unordered_map<int,int>,3> indices;
 std::array<std::vector<std::array<int,18>>,3> transitions;
 std::array<std::vector<unsigned char>,2> combined;
 PhasePruning(){
  Cube cube(3);
  auto coord=[](PhaseCoordinates c,int i){return i==0?c.twist:i==1?c.flip:c.slice;};
  for(int i=0;i<3;++i){
   auto& table=distances[i];std::deque<Cube::State> queue;
   auto goal=cube.initial();table.emplace(coord(phaseCoordinates(cube,goal),i),0);queue.push_back(std::move(goal));
   indices[i].emplace(coord(phaseCoordinates(cube,queue.front()),i),0);transitions[i].push_back({});
   while(!queue.empty()){
    auto state=std::move(queue.front());queue.pop_front();
    int d=table.at(coord(phaseCoordinates(cube,state),i));
    for(int m=0;m<18;++m){
     auto next=cube.apply(state,m);int key=coord(phaseCoordinates(cube,next),i);
     if(table.emplace(key,d+1).second){indices[i].emplace(key,int(indices[i].size()));transitions[i].push_back({});queue.push_back(std::move(next));}
     transitions[i][indices[i].at(coord(phaseCoordinates(cube,state),i))][m]=indices[i].at(key);
    }
   }
  }
  for(int g=0;g<2;++g){
   int n=int(indices[2].size());auto& d=combined[g];
   d.assign(indices[g].size()*n,255);d[0]=0;std::deque<int> q{0};
   while(!q.empty()){
    int k=q.front();q.pop_front();
    for(int m=0;m<18;++m){
     int next=transitions[g][k/n][m]*n+transitions[2][k%n][m];
     if(d[next]==255){d[next]=d[k]+1;q.push_back(next);}
    }
   }
  }
 }
 using Indexed=std::array<int,3>;
 Indexed encode(PhaseCoordinates c)const{
  return {indices[0].at(c.twist),indices[1].at(c.flip),indices[2].at(c.slice)};
 }
 Indexed advance(const Indexed& c,int m)const{
  return {transitions[0][c[0]][m],transitions[1][c[1]][m],transitions[2][c[2]][m]};
 }
 size_t indexedBound(const Indexed& c)const{
  size_t h=0,n=indices[2].size();
  for(int g=0;g<2;++g){auto d=combined[g][c[g]*n+c[2]];if(d!=255)h=std::max(h,size_t(d));}
  return h;
 }
 size_t lowerBound(PhaseCoordinates c)const{
  size_t h=0;int keys[]={c.twist,c.flip,c.slice};
  for(int i=0;i<3;++i){auto it=distances[i].find(keys[i]);if(it!=distances[i].end())h=std::max(h,size_t(it->second));}
  for(int g=0;g<2;++g){auto a=indices[g].find(keys[g]),b=indices[2].find(c.slice);if(a!=indices[g].end()&&b!=indices[2].end()){auto d=combined[g][a->second*indices[2].size()+b->second];if(d!=255)h=std::max(h,size_t(d));}}
  return h;
 }
};
}
