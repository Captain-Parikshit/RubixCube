#include "search.hpp"
#include <cassert>
struct Ring{
 using State=int;
 bool solved(int s)const{return s==0;}
 std::string key(int s)const{return std::to_string(s);}
 std::vector<int> moves(int)const{return {1,-1};}
 int apply(int s,int m)const{return (s+m+11)%11;}
};
int main(){
 Ring m;
 for(int s=0;s<11;s++){
  auto b=cubemind::search(m,s,false,{1000,10,1000});
  if(b.status!="solved"||b.moves.size()!=size_t(std::min(s,11-s)))return 1;
  auto d=cubemind::search(m,s,true,{1000,10,1000});
  if(d.status!="solved")return 2;
  int replay=s;for(int move:d.moves)replay=m.apply(replay,move);
  if(replay!=0)return 3;
 }
 for(int s=1;s<11;s++){auto d=cubemind::search(m,s,true,{1000,10,1000});int state=s;for(int move:d.moves)state=m.apply(state,move);if(d.status!="solved"||state!=0)return 4;}
 if(cubemind::search(m,5,false,{1000,1,1000}).status!="depth_limit")return 5;
 if(cubemind::search(m,5,false,{1,10,1000}).status!="node_limit")return 6;
 if(cubemind::search(m,5,false,{1000,10,0}).status!="timeout")return 7;
}
