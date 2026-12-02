#pragma once
#include "twophase.hpp"
#include <algorithm>
#include <deque>
#include <numeric>
namespace cubemind {
using Position=std::array<int,3>;
struct Permutations {
 std::array<std::vector<int>,3> values;
};
inline std::array<std::vector<Position>,3> phaseTwoPositions(){
 std::array<std::vector<Position>,3> out;
 for(int x=0;x<3;++x)for(int y=0;y<3;++y)for(int z=0;z<3;++z){
  int n=(x!=1)+(y!=1)+(z!=1);
  if(n>=2)out[n==3?0:y!=1?1:2].push_back({x,y,z});
 }
 return out;
}
inline Permutations phaseTwoCoordinates(const Cube& cube,const Cube::State& state){
 if(cube.size!=3)throw std::invalid_argument("phase two requires 3x3");
 static const auto positions=phaseTwoPositions();Permutations out;
 for(int group=0;group<3;++group)for(auto p:positions[group]){
  Position home{1,1,1};
  for(const auto& s:state)if(s.p==p){
   if(s.color<0||s.color>5)throw std::invalid_argument("invalid color");
   home[s.color/2]=s.color%2?0:2;
  }
  auto it=std::find(positions[group].begin(),positions[group].end(),home);
  if(it==positions[group].end())throw std::invalid_argument("state outside phase two subgroup");
  out.values[group].push_back(int(it-positions[group].begin()));
 }
 return out;
}
inline int permutationRank(const std::vector<int>& p){
 int rank=0;
 for(size_t i=0;i<p.size();++i){
  int smaller=0;for(size_t j=i+1;j<p.size();++j)if(p[j]<p[i])++smaller;
  rank=rank*int(p.size()-i)+smaller;
 }
 return rank;
}
inline std::vector<int> permutationUnrank(int rank,int n){
 std::vector<int> digits(n),pool(n),out;std::iota(pool.begin(),pool.end(),0);
 for(int i=n-1;i>=0;--i){digits[i]=rank%(n-i);rank/=n-i;}
 for(int d:digits){out.push_back(pool.at(d));pool.erase(pool.begin()+d);}
 return out;
}
struct PhaseTwoPruning{
 std::array<std::vector<int>,3> distances;
 std::array<std::vector<unsigned char>,2> combined;
 std::array<std::vector<std::vector<int>>,3> transitions;
 using Ranked=std::array<int,3>;
 std::array<std::vector<std::array<int,10>>,3> ranks;
 PhaseTwoPruning(){
  Cube cube(3);auto goal=cube.initial();auto moves=phaseTwoMoves();
  for(int m:moves){
   auto p=phaseTwoCoordinates(cube,cube.apply(goal,m));
   for(int g=0;g<3;++g)transitions[g].push_back(p.values[g]);
  }
  for(int g=0;g<3;++g){
   int n=g==2?4:8,count=g==2?24:40320;
   auto& table=distances[g];table.assign(count,-1);table[0]=0;std::deque<int> queue{0};
   while(!queue.empty()){
    int r=queue.front();queue.pop_front();auto p=permutationUnrank(r,n);
    for(const auto& t:transitions[g]){
     std::vector<int> next(n);for(int i=0;i<n;++i)next[i]=p[t[i]];
     int k=permutationRank(next);
     if(table[k]<0){table[k]=table[r]+1;queue.push_back(k);}
    }
   }
  }
  // Joint permutation/slice distances capture interactions missed by separate tables.
  for(int g=0;g<3;++g){
   int n=g==2?4:8,count=g==2?24:40320;
   ranks[g].resize(count);
   for(int r=0;r<count;++r){
    auto p=permutationUnrank(r,n);
    for(size_t j=0;j<moves.size();++j){
     std::vector<int> next(n);for(int i=0;i<n;++i)next[i]=p[transitions[g][j][i]];
     ranks[g][r][j]=permutationRank(next);
    }
   }
  }
  for(int g=0;g<2;++g){
   auto& d=combined[g];d.assign(40320*24,255);d[0]=0;
   std::deque<int> q{0};
   while(!q.empty()){
    int k=q.front();q.pop_front();
    for(size_t j=0;j<moves.size();++j){
     int next=ranks[g][k/24][j]*24+ranks[2][k%24][j];
     if(d[next]==255){d[next]=d[k]+1;q.push_back(next);}
    }
   }
  }
 }
 Ranked encode(const Permutations& p)const{
  return {permutationRank(p.values[0]),permutationRank(p.values[1]),permutationRank(p.values[2])};
 }
 Ranked advance(const Ranked& p,size_t j)const{
  return {ranks[0][p[0]][j],ranks[1][p[1]][j],ranks[2][p[2]][j]};
 }
 size_t rankedBound(const Ranked& p)const{
  size_t h=0;
  for(int g=0;g<3;++g){int d=distances[g][p[g]];if(d>=0)h=std::max(h,size_t(d));}
  for(int g=0;g<2;++g){auto d=combined[g][p[g]*24+p[2]];if(d!=255)h=std::max(h,size_t(d));}
  return h;
 }
 size_t lowerBound(const Permutations& p)const{
  size_t h=0;for(int g=0;g<3;++g){int d=distances[g].at(permutationRank(p.values[g]));if(d>=0)h=std::max(h,size_t(d));}for(int g=0;g<2;++g){auto d=combined[g].at(permutationRank(p.values[g])*24+permutationRank(p.values[2]));if(d!=255)h=std::max(h,size_t(d));}return h;
 }
};
}
