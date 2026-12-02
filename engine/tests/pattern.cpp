#include "astar.hpp"
#include "idastar.hpp"
#include <iostream>
int main(){
 for(int size:{2,3}){
  cubemind::Cube cube(size);auto goal=cube.initial();
  if(cubemind::patternHeuristic(cube,goal)!=0)return 1;
  for(int a=0;a<18;++a){
   auto one=cube.apply(goal,a);
   if(cubemind::heuristic(cube,one)!=1)return 2;
   for(int b=0;b<18;++b){
    auto two=cube.apply(one,b);
    auto h=cubemind::heuristic(cube,two);
    if(h>2||h>cubemind::heuristic(cube,one)+1)return 3;
   }
  }
  auto state=cube.apply(cube.apply(cube.apply(goal,0),6),12);
  auto result=cubemind::idastar(cube,state,{20000,3,10000});
  if(result.status!="solved"||result.moves.size()!=3)return 4;
  for(int m:result.moves)state=cube.apply(state,m);
  if(!cube.solved(state))return 5;
 }
 std::cout<<"Pattern heuristic checks passed\n";
}
