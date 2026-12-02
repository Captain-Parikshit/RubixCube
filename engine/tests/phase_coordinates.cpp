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
 if(tables.combined[0].size()!=2187*495||tables.combined[1].size()!=2048*495)return 7;
 for(int g=0;g<2;++g)if(std::count(tables.combined[g].begin(),tables.combined[g].end(),255)!=0)return 8;
 auto stateCheck=goal;
 for(int i=0;i<200;++i){
  auto p=cubemind::phaseCoordinates(cube,stateCheck);int m=(i*13+i/7)%18;
  auto next=cube.apply(stateCheck,m);auto q=cubemind::phaseCoordinates(cube,next);
  int a[]={p.twist,p.flip,p.slice},b[]={q.twist,q.flip,q.slice};
  for(int g=0;g<3;++g)if(tables.transitions[g][tables.indices[g].at(a[g])][m]!=tables.indices[g].at(b[g]))return 9;
  if(tables.lowerBound(q)>tables.lowerBound(p)+1)return 10;
  if(tables.advance(tables.encode(p),m)!=tables.encode(q))return 11;
  if(tables.indexedBound(tables.encode(q))!=tables.lowerBound(q))return 12;
  stateCheck=std::move(next);
 }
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
