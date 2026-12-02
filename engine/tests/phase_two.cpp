#include "phase_two.hpp"
#include <iostream>
int main(){
 cubemind::Cube cube(3);auto goal=cube.initial();cubemind::PhaseTwoPruning tables;
 for(int g=0;g<3;++g){
  int n=g==2?4:8,count=g==2?24:40320;
  if(tables.distances[g].size()!=size_t(count))return 1;
  for(int r=0;r<count;++r){
   if(cubemind::permutationRank(cubemind::permutationUnrank(r,n))!=r)return 2;
   if(tables.distances[g][r]<0)return 3;
  }
 }
 for(const auto& d:tables.combined){
  if(d.size()!=40320*24||d[0]!=0)return 8;
  if(std::count(d.begin(),d.end(),255)==int(d.size())-1)return 9;
 }
 if(tables.lowerBound(cubemind::phaseTwoCoordinates(cube,goal))!=0)return 4;
 auto moves=cubemind::phaseTwoMoves();
 for(int a:moves){
  auto one=cube.apply(goal,a);auto p=cubemind::phaseTwoCoordinates(cube,one);
  if(tables.lowerBound(p)!=1)return 5;
  for(size_t j=0;j<moves.size();++j){
   auto two=cube.apply(one,moves[j]);auto q=cubemind::phaseTwoCoordinates(cube,two);
   if(tables.lowerBound(q)>2)return 6;
   if(tables.advance(tables.encode(p),j)!=tables.encode(q))return 10;
   if(tables.rankedBound(tables.encode(q))!=tables.lowerBound(q))return 11;
   for(int g=0;g<3;++g)for(size_t i=0;i<q.values[g].size();++i)
    if(q.values[g][i]!=p.values[g][tables.transitions[g][j][i]])return 7;
  }
 }
 std::cout<<"Phase two permutation checks passed\n";
}
