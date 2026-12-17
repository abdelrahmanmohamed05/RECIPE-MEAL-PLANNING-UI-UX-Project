// follows: id, followerId, followingId  ("followerId follows followingId")
export interface Follow {
  id?: number;
  followerId: number;
  followingId: number;
}
