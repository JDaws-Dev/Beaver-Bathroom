import {defineSchema,defineTable} from 'convex/server';
import {v} from 'convex/values';

export default defineSchema({
  best:defineTable({
    player:v.string(),board:v.number(),start:v.number(),tag:v.string(),
    rank:v.number(),points:v.number(),ms:v.number()
  }).index('by_player',['player','board']).index('by_rank',['board','rank']),
  daily:defineTable({
    day:v.number(),mode:v.number(),touch:v.boolean(),totals:v.any()
  }).index('by_day',['day','mode','touch']),
  rooms:defineTable({
    code:v.string(), waiting:v.boolean(), expires:v.number(), state:v.string()
  }).index('by_code',['code']).index('by_waiting',['waiting']).index('by_expiry',['expires'])
});
