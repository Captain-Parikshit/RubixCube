#include "phase_search.hpp"
#include "twophase.hpp"
#include <iostream>
int main(){
 cubemind::Cube cube(3);cubemind::PhasePruning tables;
 auto goal=cube.initial();auto target=cubemind::phaseCoordinates(cube,goal);
 auto ready=[&](const auto& s){auto c=cubemind::phaseCoordinates(cube,s);return c.twist==target.twist&&c.flip==target.flip&&c.slice==target.slice;};
 auto zero=cubemind::phaseOneSearch(cube,goal,tables,{1,0,10000});
 if(zero.status!="solved"||!zero.moves.empty())return 1;
 for(int a=0;a<18;++a){
  auto state=cube.apply(goal,a);
  auto r=cubemind::phaseOneSearch(cube,state,tables,{1000,1,10000});
  if(r.status!="solved"||r.moves.size()>1)return 2;
  for(int m:r.moves)state=cube.apply(state,m);
  if(!ready(state))return 3;
 }
 auto state=cube.apply(cube.apply(cube.apply(goal,0),6),12);
 auto r=cubemind::phaseOneSearch(cube,state,tables,{20000,3,10000});
 if(r.status!="solved"||r.moves.size()>3)return 4;
 for(int m:r.moves)state=cube.apply(state,m);
 if(!ready(state))return 5;
 auto one=cube.apply(goal,0);
 if(cubemind::phaseOneSearch(cube,one,tables,{100,0,10000}).status!="depth_limit")return 6;
 if(cubemind::phaseOneSearch(cube,one,tables,{0,3,10000}).status!="node_limit")return 7;
 if(cubemind::phaseOneSearch(cube,one,tables,{100,3,0}).status!="timeout")return 8;
 std::cout<<"Phase one search checks passed\n";
}
