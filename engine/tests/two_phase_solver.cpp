#include "two_phase_solver.hpp"
#include <iostream>
int main(){
 cubemind::Cube cube(3);auto goal=cube.initial();
 cubemind::PhasePruning first;cubemind::PhaseTwoPruning second;
 auto check=[&](std::vector<int> scramble,bool restricted){
  auto s=goal;for(int m:scramble)s=cube.apply(s,m);
  auto r=restricted?cubemind::phaseTwoSearch(cube,s,second,{200000,12,10000}):cubemind::twoPhaseSolve(cube,s,first,second,{200000,20,10000});
  if(r.status!="solved"){std::cerr<<r.status<<"\n";return false;}
  for(int m:r.moves)s=cube.apply(s,m);
  return cube.solved(s);
 };
 if(!check({},false))return 1;
 for(int m=0;m<18;++m)if(!check({m},false))return 2;
 if(!check({6,1,9,13,4},true))return 3;
 if(!check({0,6,12},false))return 4;
 auto s=cube.apply(goal,0);
 if(cubemind::phaseTwoSearch(cube,s,second).status!="invalid")return 5;
 if(cubemind::twoPhaseSolve(cube,s,first,second,{0,20,10000}).status!="node_limit")return 6;
 if(!check({6,1,9,13,4,7,16,10},true))return 7;
 if(!check({0,6,12,3},false))return 8;
 auto limited=cubemind::twoPhaseSolve(cube,s,first,second,{1,20,10000});
 if(limited.visited>1||limited.status!="node_limit")return 9;
 for(int i=0;i<18;++i){auto t=cube.apply(goal,i);auto q=cubemind::twoPhaseSolve(cube,t,first,second,{200000,20,10000});if(q.status!="solved")return 10;for(int m:q.moves)t=cube.apply(t,m);if(!cube.solved(t))return 11;}
 std::cout<<"Two phase solver checks passed\n";
}
