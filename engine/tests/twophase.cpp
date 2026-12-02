#include <algorithm>
#include "twophase.hpp"
#include <iostream>
int main(){
 cubemind::Cube cube(3);auto goal=cube.initial();
 if(!cubemind::phaseOne(cube,goal).ready())return 1;
 auto moves=cubemind::phaseTwoMoves();
 if(moves.size()!=10)return 2;
 for(int m=0;m<18;++m){
  auto state=cube.apply(goal,m);
  bool allowed=std::find(moves.begin(),moves.end(),m)!=moves.end();
  if(cubemind::phaseOne(cube,state).ready()!=allowed)return 3;
 }
 auto state=goal;
 for(int i=0;i<100;++i){
  state=cube.apply(state,moves[(i*7+3)%moves.size()]);
  if(!cubemind::phaseOne(cube,state).ready())return 4;
 }
 std::cout<<"Phase subgroup checks passed\n";
}
