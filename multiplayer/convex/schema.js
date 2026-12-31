import {defineSchema,defineTable} from 'convex/server';
import {v} from 'convex/values';

export default defineSchema({
  rooms:defineTable({
    code:v.string(), waiting:v.boolean(), expires:v.number(), state:v.string()
  }).index('by_code',['code']).index('by_waiting',['waiting']).index('by_expiry',['expires'])
});
