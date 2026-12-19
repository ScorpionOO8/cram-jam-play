// Sunday through Saturday, followed by the weekly Challenge. Keep the names
// indexed by puzzle date so replaying an archive never changes its title.
const dailyNames=`Eight Arms Inn|Tiny Bubbles|Rain Check|Double Drizzle|Taking Names|Glowworms|A Change of Heart|The Maelstrom
The Hollow Oak|Slow Morning|Trapdoor|Rain or Shine|The Secret Address|Star Crossed|Deep Trouble|The Sea Serpent
The Big Bloom|Easy Peasy|Two of Hearts|Double Trouble|Crossed Wires|A Tight Squeeze|The Perfect Storm|The Kraken
Starfish Shallows|First Snow|Through the Ice|Snow Clouds|Candlelight|Secret Admirer|Special Delivery|The Ice Giant
The Royal Crown|A Fresh Start|Gift Tag|One Way In|Cold Feet|A Flash of Gold|Midnight Dash|The North Star
Buried Treasure|A Little Ripple|Down the Hatch|Double Date|A Break in the Fog|A Little Spark|Storm Chasers|The Undertow
The Coral Cave|Soft Landing|Overcast|Side by Side|Roll Call|The Back Door|Light Brigade|The Trench
The Great Gem|Warm Cocoa|Kindred Spirits|Two Gray Whales|Lost and Found|Blue Lightning|Signal Trouble|The Iceberg
The Snowdrop|One Fine Day|Hide and Seek|In Good Company|Return to Sender|Love Letters|The Night Shift|The Giant Squid
The Old Safe|A Small Splash|Hello My Name Is|Odd Clouds|First Kiss|Fair Weather|Out of the Blue|The Deep End
The Wishing Tree|Short and Sweet|Little Detour|Matchmakers|Cloud Cover|Sparks Fly|A Bright Idea|The Siren
A Royal Ball|Pink Lemonade|Rainy Day|Yours Truly|A Heart of Gold|Lights Out|Thunder Road|The Sea Witch
The Treehouse|Under the Sun|Postcard|Twin Peaks|Cabin Number Two|Mixed Feelings|Bolt from the Blue|The Shipwreck
The Moonstone|A Lucky Penny|Be Mine|The Hidden Path|Partly Sunny|The Great Escape|Last Call|The Riptide
Crown Jewels|Milk and Honey|Peekaboo|Rain Dance|Follow the Signs|Bright and Early|Off the Map|The Flying Fish
The Pink Diamond|Beach Day|Luggage Tag|Meant to Be|The Storm Cellar|The Keyhole|Hearts Aglow|The Harbormaster
The Keep|Dewdrops|Passing Shower|Through the Hedge|Unclaimed Mail|Perfect Match|Paper Hearts|The Labyrinth
The Spring Jewel|Bloom Time|Into the Woods|Silver Lining|Night Lights|Love Notes|April Showers|The Last Lighthouse
The Secret Grotto|Buttercup|A Little Mist|Spring Fling|Hidden Figures|Sun and Rain|Flash Flood|The Abyss
The Tin Dancer|Little Steps|Room for One|The Rabbit Warren|Signed with Love|Read the Signs|A Storm Brewing|The Behemoth
The Cherry Blossom|Soft Serve|Garden Path|Two Little Grumps|Heart to Heart|Rain Delay|Into the Mist|The Floodgates
The Clockwork Crab|Blue Skies|The Guest List|Two Pairs|Storm Warning|Below the Clouds|Love at First Light|The Sea Dragon
The Sand Dollar|Barefoot|Through the Sand|Two in a Huddle|The Lost Ticket|Come Rain or Shine|Night Crossing|The Treasure Fleet
The Old Acorn|Good Morning|One Gray Cloud|Hand in Hand|Rain Gauge|Lantern Lane|The Long Haul|The Waterfall
The Star Sapphire|Summer Breeze|Quiet Cove|Puddle Jumping|In the Spotlight|The Hidden Label|A Bright Match|The Giant Clam
The Sunflower|Honey Drop|Morning Fog|Four Hearts|A Ray of Sunshine|A Light Below|Love in the Air|The High Dive
The Coral Star|A Little Jam|Sweet Pea|Storm Front|The Lantern Room|Sealed with a Kiss|The Warning Light|The Tempest
The Emerald|Out to Sea|Nightlight|On the Same Page|Under a Cloud|Heat Lightning|Dark Waters|The Glass Reef
The Water Lily|Low Tide|The Secret Door|A Pair of Pears|A Summer Night|Weather Report|Written in Stars|The Big Dipper
The Brass Diver|Daybreak|Sea Fog|The Long Way Round|Love and Thunder|The Old Route|Against the Tide|The Ghost Ship
The Hidden Lagoon|Sunbeam|Heartstrings|Two Raincoats|Moonlit Bay|Cloud Atlas|The Great Divide|The Tide Turner
The Pirate Chest|Sandcastle|Beach Tunnel|Smitten|Storm Shelter|An Old Flame|Hot Pursuit|The Barracuda
The Mighty Oak|Peach Fizz|Ticket Please|Twin Showers|The Secret Station|Flashlight Tag|A Narrow Escape|The Lost City
The Captain’s Gold|Sweet and Simple|Salt Spray|In Harmony|The Back Channel|A Summer Storm|The Final Stop|The Navigator
The Hidden Harbor|Drifting By|A Small Door|Check the List|Beneath the Pier|Storm Lanterns|The Lookout|The Sunken Bell
The Sea Castle|Cool Water|By the Numbers|The Double Dip|Safe Harbor|Across the Miles|Between Two Fires|The Deep Freeze
The Rusty Lock|A Day Off|Open Sesame|Two Umbrellas|A Name to Remember|Forecast Unknown|Follow the Light|The Sea Monster
The Acorn Inn|A Gentle Push|Little Thunder|Go Fish|The Rain Collector|Hide the Evidence|Sparkling Hearts|The Midnight Sun
The Cloud Palace|A Dab of Jam|Little Crush|Thunderheads|Flashing Lights|The Love List|Hot Water|The Eye of the Storm
The Toymaker|Bubble Bath|Misty Morning|A Hole in One|Weather Station|Long Distance|A Wild Ride|The Grand Illusion
The Crystal Ball|A Drop of Sun|Glow Bug|The Name Game|Head for Cover|The Beacon|The Sinking Feeling|The Sea King
The Sand Fortress|Sundae Scoop|Secret Stairs|Two to Tango|Name That Cloud|Lights on the Bay|The Winding Road|The Longest Night
The Coral Crown|Morning Mist|Firefly Lane|Dark and Stormy|In Plain Sight|With Love|The Rocky Road|The Lighthouse Keeper
The Sea Cave|Pear Jam|A Quiet Corner|Seeing Double|Blown Away|The Short List|Light in the Storm|The Last Voyage
The Harvest Star|Warm Muffin|A Tiny Glow|Rain Boots|Fall in Love|A Cold Front|The Haunted Pier|The Anglerfish
The Owl Tree|Apple Picking|Down Below|The Odd Couple|The Storm Drain|Hidden in the Attic|The Night Watch|The Black Lagoon
The Pumpkin King|A Little Treat|Trick or Treat|Spooky Skies|Into the Dark|The Haunted House|The Witching Hour|The Phantom Tide
The Bat Castle|Caramel Apple|The Secret Room|Name That Ghost|A Flicker of Light|Behind the Wall|Skeleton Key|The Headless Captain
The Spooky Star|A Clean Slate|Drizzle|The Side Entrance|The Shipping Label|A Warm Glow|Dangerous Waters|The Kraken Returns
The Crystal Cave|Pocket Change|The Old Mine|Two Storms|Street Lights|Heart of the Storm|Lightning Fast|The Big Chill
The Citadel|A Quiet Moment|Distant Thunder|Made for Two|The First Frost|The Lost Signal|Through the Fog|The Forgotten Reef
The Windup Whale|Little Acorn|A Place for You|Scattered Showers|Night Mail|The Hidden Spark|All Hands on Deck|The Sea of Stars
The Sunken Chest|Cinnamon Swirl|One Snowflake|Good Neighbors|A Winter Coat|A Fond Farewell|The Way Home|The Frost Giant
The Snowy Oak|A Cup of Tea|Fresh Tracks|Two Snowmen|Special Post|Holiday Cards|The Winter Storm|The Ice Palace
The Winter Rose|Soft Snow|A Little Love|Twin Tunnels|A Guiding Light|Snowbound|The Wishlist|The Midnight Train
The Mistletoe Crown|Hot Chocolate|Chimney Sweep|Name Tags|Warm Hearts|Home for the Night|Northern Lights|The Snow Queen
The Clock Strikes|A New Leaf|Last Post|Old Friends|The Exit Sign|Fireworks|The Last Dance|The Grand Finale
Castle of Ice|Fresh Jam|A New Address|Mitten Match|Ice Fishing|Drifting North|The Long Thaw|The White Whale
The Frosty Den|Toast Points|Lost Slipper|Tucked Away|Frozen Toes|Thin Ice|Snowed In|Under the Glacier
Cloud Palace|Puff Pastry|The Bell Rope|High Windows|A Secret Stair|Above the Mist|Royal Riddle|The Glass Fortress
Tin Penguin|Beep Beep|Tiny Gears|Loose Screw|Spare Parts|Battery Low|The Off Switch|Machine Monster
Winter Jewels|Sugar Cube|Pink Frosting|Cut the Cake|Party of Eight|Hide the Gifts|Make a Wish|The Feast of Kings
Tower of Tarts|Berry Sweet|Pie Crust|Jam Tomorrow|Stolen Spoon|Sticky Fingers|The Last Crumb|The Queen of Tarts
Love in Bloom|Dear Ollie|Sealed with Jam|Paper Roses|Guess Who|Cupid’s Arrow|The Perfect Date|The Heart Thief
Crown of Coral|Sea Salt|Baby Blues|A Small Favor|Neptune’s Net|The Lost Pearl|High Council|The Coral Throne
Leap Machine|Spring Step|An Extra Day|Frog Chorus|Lily Pads|A Long Jump|Over the Pond|The Clock Eater
The Sap Tree|Tiny Tap|Maple Syrup|Pancake Stack|Sticky Boots|Up a Tree|Branch Office|The Forest Giant
Wild Daffodil|Green Shoots|Morning Dew|Four Leaves|Patch of Gold|Lucky Socks|Rainbow Chase|The Emerald Isle
A Cozy Cave|Wake Up Call|One More Nap|Blink Twice|Sleepwalking|Midnight Snack|The Dream Door|The Sandman
The Nesting Oak|First Egg|Feather Bed|Twig by Twig|Two for Tea|Shell Game|The Great Hatch|The Winged Beast
April Fool’s Gold|Rubber Duck|Made You Look|A Good Yarn|Banana Peel|The Fake Key|Under Your Nose|The Master Thief
Raindrop Tree|Wet Paint|Leaky Roof|Under My Umbrella|Mud Pies|Into the Gutter|Rain Parade|The Great Flood
The Mint Jewel|Candy Floss|One Scoop|Cherry on Top|Sugar Rush|Fudge Ripple|The Big Drip|The Sundae Summit
The Tree House|Rope Ladder|No Shoes|The Password|A Hidden Hatch|Club Rules|The Clubhouse|The Secret Society
The Kelp Cave|Low Water|Warm Sand|A Little Shy|Rock Pool|A Sudden Splash|Tide Turner|The Eighth Wave
The Picnic Oak|Jam Sandwich|A Few Ants|Checkered Cloth|Basket Case|A Trail of Crumbs|The Uninvited|The Hungry Swarm
Daisy Crown|Petal Pink|In the Weeds|Dandelion Days|A Busy Bee|Bee Line|Sting in the Tail|The Honey Queen
The Sea Chest|Paper Boat|Ship’s Biscuit|All Aboard|Stowaway|Off Course|Over the Side|The Ghost Armada
The Sand Citadel|Bucket List|Blue Shovel|Wet Socks|Shell Road|Moat Patrol|The Rising Sea|The Tidal Giant
The Sun King|Bright Start|Sun Hat|Freckle Face|Pool Rules|In the Shade|Heat Wave|The Solar Flare
Lemonade Bot|One Lemon|Sour Face|Ice Cubes|Another Round|The Daily Grind|Out of Juice|The Squeeze
Sunflower Tower|Bird Seed|Big Yellow|Petals in Pairs|A Long Shadow|Follow the Sun|The Longest Day|The Burning Sky
The Toy Chest|Toy Train|Odd Blocks|Marble Run|Missing Piece|Wind Me Up|Floor Is Lava|The Toy Box King
The Smuggler’s Den|Aye Aye|The Black Flag|Land Ahoy|Walk the Plank|Mutiny|Cannonball|The Pirate Fleet
Cloud Nine Lives|Kitten Nap|A Loose Thread|On the Fence|Cat Burglar|Nine Tails|Out of the Bag|The Alley King
The Foam Crown|Flip Flops|Board Wax|Hang Ten|A Perfect Curl|Wipeout|Caught in the Curl|The Rogue Wave
The Blue Opal|A Little Glint|Beach Glass|Silver Streak|Stone Skipping|The Ripple Effect|Hidden Depths|The Sapphire Abyss
The Lotus Pond|Pond Skater|Dragonfly|A Small Croak|Toad in a Hole|A Fishy Tale|Deep End Dive|The Lily Monster
The Diving Bell|Mask On|Flipper Flop|Equal Pressure|Air Pocket|Bubbles Below|The Last Breath|The Mariana Trench
The Echo Cave|Say Hello|Hello Again|Repeat After Me|Loud and Clear|Quiet Please|A Distant Roar|The Sleeping Titan
The Pirate’s Pay|Loose Change|Three Coins|Split the Bill|A Fair Trade|Double or Nothing|Pay the Piper|The Dragon’s Hoard
The Sunset Ruby|Peach Skies|Rosy Cheeks|Red Sail|Golden Hour|Going Going Gone|Nightfall|The Crimson Moon
School Bot|First Bell|Lunch Money|Pencil Case|Pop Quiz|Show and Tell|After School|The Final Exam
The Amber Drop|Buttered Toast|Apple Jelly|A Little Tart|Jam Session|A Sticky Lid|Into the Fire|The Boiling Point
The Harvest Crown|Hay Bale|Corn Maze|A Scarecrow|Cider Press|Pumpkin Patch|Harvest Moon|The Crow King
Castle of Leaves|A Cool Breeze|Red and Gold|A Leaf Boat|The Rake|Piled High|Gone with the Wind|The Autumn Gale
The Attic Trunk|Dust Bunny|Old Photos|A Strange Map|The Loose Board|Footsteps|The Locked Room|The Walking House
The Cat’s Eye|Black Fur|A Little Hiss|Bad Luck|Moonlit Roofs|Whisker Trouble|The Ninth Life|The Rooftop Beast
The Candy Stash|Tiny Fangs|Sweet Tooth|Gummy Worms|Wrapped Up|Sticky Situation|The Sugar Trap|The Goblin Market
The Bat Crown|Upside Down|Open at Dusk|The Belfry|Something Stirring|The Long Cape|A Bite at Midnight|The Vampire King
The Ghost Orchid|Boo Berry|Costume Party|Mask Swap|Cobweb Corner|A Witch’s Brew|The Graveyard Shift|The Hollow Horseman
The Lantern Oak|Little Wick|Light a Match|Moths at Play|Firefly Jar|Glow in the Dark|Last Light Out|The Endless Night
The Cook’s Chest|One Onion|Hot Potato|The Soup Pot|Taste Test|Too Many Cooks|Kitchen Chaos|The Hungry Mountain
The Gravy Train|Pie Time|Pass the Peas|Bigger Plate|Room for More|Second Helping|The Washing Up|The Banquet Beast
The Polar Den|First Flake|Snow Boots|A Warm Scarf|Slippery Slope|Downhill Race|Avalanche|The Frozen Sea
Gingerbread Keep|Cookie Dough|Spice Rack|Icing Sugar|Candy Windows|A Crooked Roof|The Cookie Caper|The Cookie Giant
The Wish Oak|A Little Note|Red Ribbon|Paper Chain|Star on Top|Tangled Lights|One Wish Left|The Wish Keeper
The Ice Blossom|Snow Angel|Frosted Glass|Skating Pairs|Snow Fort|A Cold Snap|Winter’s Eve|The North Wind
The Midnight Gem|Stocking Feet|Boxing Day|The Yearbook|Time Capsule|Seconds Left|The Big Countdown|The Keeper of Time`.split('\n').map(week=>week.split('|'));
export function titleFor(number,bonus=false){
  const i=number-1,week=bonus?i:Math.floor(i/7);
  return dailyNames[week]?.[bonus?7:i%7]||(bonus?'Weekly Challenge':'Daily Puzzle')
}
