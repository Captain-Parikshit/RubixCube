#pragma once
#include "cube.hpp"
#include <array>
namespace cubemind {
// U/D axis is Y. Corner orientation is zero when the U/D sticker is on Y.
// Edge orientation: U/D sticker on Y, or F/B sticker on Z for middle edges.
struct PhaseOne {
 int twisted=0,flipped=0,misplacedSlice=0;
 bool ready()const{return twisted==0&&flipped==0&&misplacedSlice==0;}
};
inline PhaseOne phaseOne(const Cube& cube,const Cube::State& state){
 if(cube.size!=3)throw std::invalid_argument("two-phase requires 3x3");
 PhaseOne out;
 for(int x=0;x<3;++x)for(int y=0;y<3;++y)for(int z=0;z<3;++z){
  std::array<int,3> p{x,y,z};
  int boundary=(x!=1)+(y!=1)+(z!=1);
  if(boundary<2)continue;
  const Cube::Sticker* ud=nullptr;const Cube::Sticker* fb=nullptr;
  for(const auto& s:state)if(s.p==p){
   if(s.color/2==1)ud=&s;
   if(s.color/2==2)fb=&s;
  }
  if(boundary==3){if(!ud||ud->n[1]==0)++out.twisted;}
  else if(ud){if(ud->n[1]==0)++out.flipped;}
  else {
   if(!fb||fb->n[2]==0)++out.flipped;
   if(y!=1)++out.misplacedSlice;
  }
 }
 return out;
}
inline std::vector<int> phaseTwoMoves(){
 std::vector<int> out;
 for(int m=0;m<18;++m)if(m/3==2||m/3==3||m%3==1)out.push_back(m);
 return out;
}
}
