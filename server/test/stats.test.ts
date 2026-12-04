import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseCodechef, StatsError } from '../stats.ts';

test('parses a CodeChef profile', () => {
  const stats = parseCodechef(`<div id="rating-block-all"><div class="rating-header">
    <div class="rating-number"> 1845 </div><div class="rating-star"><span>★</span><span>★</span></div>
    <small>(Highest Rating 1901)</small></div>
    <div class="rating-ranks"><strong> 1,234 </strong><strong> Inactive </strong></div></div>
    <script>
    var all_rating = [{"rating":"1845","rank":"22","name":"Starters [Div 2]; final","end_date":"2023-02-08 22:30:00"}];
    </script>`, 'someone');
  assert.equal(stats.rating, 1845);
  assert.equal(stats.maxRating, 1901);
  assert.equal(stats.title, '2★');
  assert.equal(stats.globalRank, 1234);
  assert.equal(stats.countryRank, null);
  assert.deepEqual(stats.contests, [
    { name: 'Starters [Div 2]; final', date: '2023-02-08T17:00:00.000Z', rating: 1845, rank: 22 },
  ]);
});

test('rejects unrecognised pages', () => {
  assert.throws(() => parseCodechef('<html></html>', 'x'), StatsError);
});
