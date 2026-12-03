#include "cube.hpp"
#include "search.hpp"
#include "iddfs.hpp"
#include "bidirectional.hpp"
#include "astar.hpp"
#include "idastar.hpp"
#include "two_phase_solver.hpp"
#include <array>
#include <limits>
#include <stdexcept>
static std::array<unsigned char,54> input;
static cubemind::Result result;
extern "C" {
unsigned char* solver_input(){return input.data();}
int solver_run(int size,int dfs,int nodes,int depth,int ms){
 result=cubemind::Result{};
 if(dfs<0||dfs>6||size<2||size>3||nodes<1||nodes>(dfs==6||dfs==5?10000000:1000000)||depth<0||depth>30||ms<0)return 6;
 if(dfs==6&&size!=3)return 6;
 cubemind::Cube cube(size);auto state=cube.initial();int counts[6]={};
 for(size_t i=0;i<state.size();++i){int c=input[i];if(c>5)return 6;state[i].color=c;++counts[c];}
 for(int c:counts)if(c!=size*size)return 6;
 cubemind::Limits limits{size_t(nodes),size_t(depth),ms==0?std::numeric_limits<double>::infinity():double(ms)};
 if(dfs==6){
  try{
   static const cubemind::PhasePruning first;
   static const cubemind::PhaseTwoPruning second;
   result=cubemind::twoPhaseSolve(cube,state,first,second,limits);
  }catch(const std::invalid_argument&){return 6;}
  catch(const std::out_of_range&){return 6;}
 }else result=dfs==5?cubemind::idastar(cube,state,limits):dfs==4?cubemind::astar(cube,state,limits):dfs==3?cubemind::bidirectional(cube,state,limits):dfs==2?cubemind::iddfs(cube,state,limits):cubemind::search(cube,state,dfs==1,limits);
 if(result.status=="invalid")return 6;
 if(result.status=="solved")return 0;
 if(result.status=="timeout")return 1;
 if(result.status=="node_limit")return 2;
 if(result.status=="depth_limit")return 3;
 return 4;
}
int solver_length(){return int(result.moves.size());}
int solver_move(int i){return i>=0&&size_t(i)<result.moves.size()?result.moves[i]:-1;}
int solver_visited(){return int(result.visited);}
int solver_expanded(){return int(result.expanded);}
double solver_ms(){return result.ms;}
}
