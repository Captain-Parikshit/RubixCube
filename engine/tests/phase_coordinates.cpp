#include "phase_coordinates.hpp"
#include "twophase.hpp"
#include <iostream>
int main(){
 cubemind::Cube cube(3);auto goal=cube.initial();auto c=cubemind::phaseCoordinates(cube,goal);
 if(c.twist||c.flip)return 1;
 cubemind::PhasePruning tables;
 if(tables.distances[0].size()!=2187||tables.distances[1].size()!=2048||tables.distances[2].size()!=495){
  for(auto& t:tables.distances)std::cerr<<t.size()<<" ";return 2;
 }
 if(tables.lowerBound(c)!=0)return 3;
 for(int a=0;a<18;++a){
  auto one=cube.apply(goal,a);auto q=cubemind::phaseCoordinates(cube,one);
  if(tables.lowerBound(q)>1)return 4;
  for(int b=0;b<18;++b){
   auto two=cube.apply(one,b);auto r=cubemind::phaseCoordinates(cube,two);
   if(tables.lowerBound(r)>2||tables.lowerBound(r)>tables.lowerBound(q)+1)return 5;
  }
 }
 auto state=goal;
 auto moves=cubemind::phaseTwoMoves();
 for(int i=0;i<100;++i){
  state=cube.apply(state,moves[(i*7+3)%moves.size()]);
  auto p=cubemind::phaseCoordinates(cube,state);
  if(p.twist||p.flip||p.slice!=c.slice)return 6;
 }
 std::cout<<"Phase coordinate checks passed\n";
}
