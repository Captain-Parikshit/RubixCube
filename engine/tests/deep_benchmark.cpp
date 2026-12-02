#include "two_phase_solver.hpp"
#include <iostream>
#include <random>
#include <iomanip>
int main(int argc,char** argv){
 int trials=argc>1?std::stoi(argv[1]):3;
 if(trials<1||trials>100)return 2;
 cubemind::Cube cube(3);
 auto begin=std::chrono::steady_clock::now();
 cubemind::PhasePruning first;cubemind::PhaseTwoPruning second;
 std::cerr<<"table_init_ms="<<std::chrono::duration<double,std::milli>(std::chrono::steady_clock::now()-begin).count()<<"\n";
 std::mt19937 rng(20261203);
 std::cout<<"depth,trial,status,solution_length,visited,expanded,ms,scramble\n";
 for(int depth:{10,15,20,25}){
  int successes=0;
  for(int trial=0;trial<trials;++trial){
   auto state=cube.initial();std::vector<int> scramble;int last=-1;
   for(int i=0;i<depth;++i){
    int m;do{m=int(rng()%18);}while(m/3==last);
    last=m/3;scramble.push_back(m);state=cube.apply(state,m);
   }
   auto r=cubemind::twoPhaseSolve(cube,state,first,second,{500000,30,3000});
   if(r.visited>500000||r.moves.size()>30)return 3;
   if(r.status=="solved"){
    for(int m:r.moves)state=cube.apply(state,m);
    if(!cube.solved(state))return 4;
    ++successes;
   }else if(r.status!="timeout"&&r.status!="node_limit"&&r.status!="depth_limit"&&r.status!="exhausted")return 5;
   std::cout<<depth<<","<<trial<<","<<r.status<<","<<r.moves.size()<<","<<r.visited<<","<<r.expanded<<","<<std::fixed<<std::setprecision(2)<<r.ms<<",";
   for(int m:scramble)std::cout<<m<<" ";
   std::cout<<"\n";
  }
  std::cerr<<"depth="<<depth<<" solved="<<successes<<"/"<<trials<<"\n";
 }
}
