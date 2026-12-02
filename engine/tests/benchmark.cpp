#include "cube.hpp"
#include "search.hpp"
#include "iddfs.hpp"
#include "bidirectional.hpp"
#include "astar.hpp"
#include "idastar.hpp"
#include <iostream>
int main(){
 cubemind::Cube cube(3);auto state=cube.initial();
 for(int m:{0,6,12,3})state=cube.apply(state,m);
 cubemind::Limits lim{20000,4,10000};
 auto begin=std::chrono::steady_clock::now();
 auto h=cubemind::heuristic(cube,state);
 std::cout<<"pattern initialization ms,"<<std::chrono::duration<double,std::milli>(std::chrono::steady_clock::now()-begin).count()<<",heuristic,"<<h<<"\n";
 std::cout<<"algorithm,status,moves,visited,expanded,ms\n";
 auto report=[&](const char* name,const cubemind::Result& r){
  std::cout<<name<<","<<r.status<<","<<r.moves.size()<<","<<r.visited<<","<<r.expanded<<","<<r.ms<<"\n";
  if(r.status=="solved"){auto s=state;for(int m:r.moves)s=cube.apply(s,m);if(!cube.solved(s))throw std::runtime_error("invalid solution");}
 };
 report("BFS",cubemind::search(cube,state,false,lim));
 report("DFS",cubemind::search(cube,state,true,lim));
 report("IDDFS",cubemind::iddfs(cube,state,lim));
 report("Bidirectional",cubemind::bidirectional(cube,state,lim));
 report("A*",cubemind::astar(cube,state,lim));
 report("IDA*",cubemind::idastar(cube,state,lim));
}
