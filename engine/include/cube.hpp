#pragma once
#include <array>
#include <string>
#include <vector>
#include <stdexcept>
namespace cubemind {
struct Cube {
 struct Compact {
  using State=std::string;
  std::array<std::vector<size_t>,18> permutations;
  State goal;
  std::vector<int> moves(const State&)const{std::vector<int> out;for(int i=0;i<18;++i)out.push_back(i);return out;}
  bool redundant(int previous,int next)const{return previous>=0&&previous/3==next/3;}
  State apply(const State& state,int move)const{State out=state;for(size_t i=0;i<state.size();++i)out[i]=state[permutations.at(move)[i]];return out;}
  const State& key(const State& state)const{return state;}
  bool solved(const State& state)const{return state==goal;}
 };
 struct Sticker {std::array<int,3> p,n;int color;};
 using State=std::vector<Sticker>;
 int size;
 explicit Cube(int s):size(s){if(s<2||s>3)throw std::invalid_argument("search supports 2x2 and 3x3");}
 State initial()const{
 State out;
 for(int f=0;f<6;++f){int axis=f/2,a=(axis+1)%3,b=(axis+2)%3,sign=f%2?-1:1;
 for(int i=0;i<size;++i)for(int j=0;j<size;++j){Sticker s{};s.color=f;s.p[axis]=sign>0?size-1:0;s.p[a]=i;s.p[b]=j;s.n[axis]=sign;out.push_back(s);}}
 return out;
 }
 Compact compact()const{
  Compact out;auto base=initial();out.goal=key(base);
  for(size_t i=0;i<base.size();++i)base[i].color=int(i);
  for(int m=0;m<18;++m){auto k=key(apply(base,m));for(char c:k)out.permutations[m].push_back(size_t(c-'0'));}
  return out;
 }
 bool redundant(int previous,int next)const{return previous>=0&&previous/3==next/3;}
 std::vector<int> moves(const State&)const{std::vector<int> out;for(int i=0;i<18;++i)out.push_back(i);return out;}
 State apply(State state,int move)const{
 if(move<0||move>=18)throw std::invalid_argument("invalid move");
 int f=move/3,axis=f/2,a=(axis+1)%3,b=(axis+2)%3,sign=f%2?-1:1,m=size-1;
 for(auto& s:state){if(s.p[axis]!=(sign>0?m:0))continue;
 for(int t=0;t<move%3+1;++t){int pa=s.p[a],pb=s.p[b],na=s.n[a],nb=s.n[b];s.p[a]=sign>0?pb:m-pb;s.p[b]=sign>0?m-pa:pa;s.n[a]=sign*nb;s.n[b]=-sign*na;}}
 return state;
 }
 std::string key(const State& state)const{
 std::string out(6*size*size,'?');
 for(const auto& s:state){int axis=0;while(axis<3&&s.n[axis]==0)++axis;if(axis==3)throw std::invalid_argument("invalid normal");
 int f=2*axis+(s.n[axis]<0),a=(axis+1)%3,b=(axis+2)%3;
 out.at(f*size*size+s.p[a]*size+s.p[b])=char('0'+s.color);}
 return out;
 }
 bool solved(const State& state)const{for(const auto& s:state)if(s.n[s.color/2]!=(s.color%2?-1:1))return false;return true;}
};
}
