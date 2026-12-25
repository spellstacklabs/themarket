import {
  BoothLevelInfo,
  BuyerGambleOffer,
  DeliveryWindfall,
  LuckyFindOutcome,
  MarketBreakOutcome,
  MarketCondition,
  PerkInfo,
  SocialBoostOutcome,
  TokenId,
} from '../types/game';

export const BOOTH_LEVELS: Record<1 | 2 | 3 | 4, BoothLevelInfo> = {
  1: {
    level: 1,
    name: 'Folding Table',
    upgradeCost: 0,
    paydayBonus: 0,
    description: 'Classic starting setup! Upgrade for extra cash on every payday space.',
  },
  2: {
    level: 2,
    name: 'Striped Tent',
    upgradeCost: 100,
    paydayBonus: 20,
    description: 'Shaded canopy charm! Earn +$20 bonus cash on every payday & rush.',
  },
  3: {
    level: 3,
    name: 'Cedar Display',
    upgradeCost: 200,
    paydayBonus: 40,
    description: 'Tiered honey shelves! Earn +$40 bonus cash on every payday & rush.',
  },
  4: {
    level: 4,
    name: 'Deluxe Booth',
    upgradeCost: 350,
    paydayBonus: 60,
    description: 'Flagship corner showcase! Earn +$60 bonus cash on every payday & rush.',
  },
};

export const PERK_CATALOG: PerkInfo[] = [
  {
    id: 'storm_shield',
    name: 'Storm Shield',
    cost: 60,
    shortEffect: 'Blocks weather losses',
    description: 'Bolts your tent down tight so rain, wind, and storm cards cost you $0!',
  },
  {
    id: 'card_reader',
    name: 'Tap-to-Pay',
    cost: 70,
    shortEffect: '+$20 every payday',
    description: 'Never lose a sale! Adds +$20 bonus cash to every Payday, Rush, and Order.',
  },
  {
    id: 'lucky_charm',
    name: 'Lucky Charm',
    cost: 65,
    shortEffect: '+$25 on card wins',
    description: 'A golden bee charm that adds +$25 extra cash whenever a card pays you!',
  },
];

export const TOKEN_OPTIONS: Array<{
  id: TokenId;
  name: string;
  tagline: string;
}> = [
  { id: 'honey_jar', name: 'Honey Jar', tagline: 'Pure golden sweetness' },
  { id: 'bumblebee', name: 'Bumblebee', tagline: 'Fast & buzzing' },
  { id: 'red_tractor', name: 'Red Tractor', tagline: 'Steady farm grit' },
  { id: 'market_tent', name: 'Market Tent', tagline: 'Classic vendor pride' },
  { id: 'delivery_truck', name: 'Delivery Truck', tagline: 'Road trip hustler' },
  { id: 'sunflower', name: 'Sunflower', tagline: 'Bright market charm' },
];

export const PLAYER_COLORS: Array<{ hex: string; name: string }> = [
  { hex: '#D97706', name: 'Honey Amber' },
  { hex: '#1E6B42', name: 'Market Green' },
  { hex: '#C73A2B', name: 'Barn Red' },
  { hex: '#2563EB', name: 'Delivery Blue' },
  { hex: '#7C3AED', name: 'Lavender Plum' },
  { hex: '#0D9488', name: 'Teal Canopy' },
];

export const MARKET_CONDITIONS: MarketCondition[] = [
  {
    id: 'sunny_saturday',
    title: 'Sunny Saturday',
    weather: 'sunny',
    description: 'Blue skies and happy shoppers! +$15 extra on every payday.',
    paydayBonus: 15,
  },
  {
    id: 'food_truck_festival',
    title: 'Food Truck Festival',
    weather: 'festival',
    description: 'Big crowds wandering downtown! +$25 extra on every payday.',
    paydayBonus: 25,
  },
  {
    id: 'crisp_autumn_breeze',
    title: 'Crisp Morning Breeze',
    weather: 'breezy',
    description: 'Coffee-in-hand shoppers everywhere! +$10 extra on every payday.',
    paydayBonus: 10,
  },
  {
    id: 'artisan_craft_fair',
    title: 'Downtown Art Walk',
    weather: 'sunny',
    description: 'Gift hunters packing the square! +$20 extra on every payday.',
    paydayBonus: 20,
  },
  {
    id: 'passing_drizzle',
    title: 'Light Passing Drizzle',
    weather: 'drizzle',
    description: 'Umbrellas slow foot traffic slightly (-$10 on paydays).',
    paydayBonus: -10,
  },
  {
    id: 'overcast_steady',
    title: 'Mild & Steady',
    weather: 'cloudy',
    description: 'Easy strolling weather around the market square.',
    paydayBonus: 0,
  },
  {
    id: 'summer_heatwave',
    title: 'Warm Midday Sun',
    weather: 'heatwave',
    description: 'Shoppers dip in for quick treats (-$5 on paydays).',
    paydayBonus: -5,
  },
];

export const BUYER_DEALS: BuyerGambleOffer[] = [
  {
    id: 'pizza_hot_honey',
    buyerName: "Sal's Wood-Fired Pizza",
    headline: 'Pizza Shop Hot Honey Deal!',
    pitch: '"Take a quick $75 check right now, OR roll 3+ for a giant $150 contract!"',
    safeCash: 75,
    riskWinCash: 150,
    riskLoseCash: 20,
    winThreshold: 3,
  },
  {
    id: 'corner_grocer_honey',
    buyerName: 'Oak Street Grocer',
    headline: 'Local Shelf Placement!',
    pitch: '"Safe $80 hand-shake payout, OR roll 4+ for a $175 end-cap display bonus!"',
    safeCash: 80,
    riskWinCash: 175,
    riskLoseCash: 15,
    winThreshold: 4,
  },
  {
    id: 'corporate_gift_boxes',
    buyerName: 'Maple Creek Realty',
    headline: 'Welcome Gift Baskets!',
    pitch: '"Pocket $70 guaranteed, OR roll 3+ to impress the whole office for $145!"',
    safeCash: 70,
    riskWinCash: 145,
    riskLoseCash: 20,
    winThreshold: 3,
  },
  {
    id: 'brunch_cafe_account',
    buyerName: 'The Biscuit & Bee Cafe',
    headline: 'Weekend Brunch Feature!',
    pitch: '"Easy $65 check, OR roll 4+ to land the Sunday cover feature for $165!"',
    safeCash: 65,
    riskWinCash: 165,
    riskLoseCash: 25,
    winThreshold: 4,
  },
  {
    id: 'boutique_hotel',
    buyerName: 'The Clocktower Inn',
    headline: 'Hotel Welcome Totes!',
    pitch: '"Guaranteed $85 tip, OR roll 4+ to score the VIP wedding block for $190!"',
    safeCash: 85,
    riskWinCash: 190,
    riskLoseCash: 20,
    winThreshold: 4,
  },
];

export const LOCAL_DELIVERIES: DeliveryWindfall[] = [
  {
    id: 'deliv_tea_shop',
    customerName: 'Mrs. Gable’s Tea Parlor',
    destination: '2 blocks down Main Street',
    flavorText: '"Afternoon tea starts in ten minutes — you saved the day!"',
    cashPayout: 65,
    isBigOrder: false,
  },
  {
    id: 'deliv_neighborhood_brunch',
    customerName: 'The Henderson Family',
    destination: 'Elm Street Porch Drop',
    flavorText: '"Surprise in-laws just pulled in! Here’s a generous porch tip!"',
    cashPayout: 70,
    isBigOrder: false,
  },
  {
    id: 'deliv_coffee_roaster',
    customerName: 'Copper Kettle Coffee',
    destination: 'Town Square Alley',
    flavorText: '"Our honey lavender lattes are flying out the door — keep the change!"',
    cashPayout: 75,
    isBigOrder: false,
  },
  {
    id: 'deliv_florist',
    customerName: 'Petals & Twine Florist',
    destination: 'Courthouse Row',
    flavorText: '"Everyone loved the local honey ribbon tie-in! Extra tip for fast delivery."',
    cashPayout: 80,
    isBigOrder: false,
  },
];

export const SPECIAL_ORDERS: DeliveryWindfall[] = [
  {
    id: 'spec_wedding_favors',
    customerName: 'Barnhouse Wedding Planner',
    destination: 'Meadow View Estate',
    flavorText: '"The happy couple wants Jessica Farms favors at every single table!"',
    cashPayout: 115,
    isBigOrder: true,
  },
  {
    id: 'spec_chef_tasting',
    customerName: 'Chef Marco’s Supper Club',
    destination: 'Historic Courthouse Loft',
    flavorText: '"Tonight’s five-course menu spotlights your farm — huge applause & big check!"',
    cashPayout: 125,
    isBigOrder: true,
  },
  {
    id: 'spec_gift_hamper',
    customerName: 'Town Hall VIP Gala',
    destination: 'Clocktower Ballroom',
    flavorText: '"Best local treat of the evening! They doubled your thank-you tip!"',
    cashPayout: 135,
    isBigOrder: true,
  },
  {
    id: 'spec_spicy_festival',
    customerName: 'County Wings Cookoff',
    destination: 'Fairgrounds Pavilion',
    flavorText: '"The judges couldn’t get enough sweet heat — jackpot payout!"',
    cashPayout: 120,
    isBigOrder: true,
  },
];

export const SOCIAL_MEDIA_OUTCOMES: SocialBoostOutcome[] = [
  {
    id: 'viral_fb_reel',
    platform: 'Viral Reel',
    title: 'Your Honey Pour Goes Viral!',
    description: '42,000 locals watched a slow-motion drizzle filmed right at your stand!',
    instantCash: 45,
    grantsDoubleNext: true,
  },
  {
    id: 'foodie_influencer',
    platform: 'Food Creator',
    title: 'Local Influencer Discovers You!',
    description: '"10 out of 10, run don’t walk!" Instant line forms down the sidewalk!',
    instantCash: 55,
    grantsDoubleNext: true,
  },
  {
    id: 'video_shared',
    platform: 'Community Buzz',
    title: 'Hometown Page Shares Your Clip!',
    description: 'Neighbors rally to support local — tips jar overflows immediately!',
    instantCash: 60,
    grantsDoubleNext: true,
  },
  {
    id: 'local_biz_tag',
    platform: 'Bakery Shoutout',
    title: 'Downtown Bakery Tags You!',
    description: 'The coffee line marched straight from the square to your table!',
    instantCash: 40,
    grantsDoubleNext: true,
  },
];

export const MARKET_BREAK_OUTCOMES: MarketBreakOutcome[] = [
  {
    id: 'iced_coffee_chat',
    title: 'Fresh Coffee & Tip Jar',
    description: 'Hot mug, warm laughs with the kettle corn crew, and a surprise $35 regular tip!',
    cashBonus: 35,
  },
  {
    id: 'acoustic_guitar',
    title: 'Relaxing Banjo Set',
    description: 'You kick back during the acoustic duo and happy shoppers leave $45 in tips!',
    cashBonus: 45,
  },
  {
    id: 'voucher_break',
    title: 'Organizer’s Coffee Break',
    description: 'Organizer Dave hands you a free Fee Waiver voucher for your next Market Fee!',
    cashBonus: 25,
    grantsFeeWaiver: true,
  },
];

export const LUCKY_FIND_OUTCOMES: LuckyFindOutcome[] = [
  {
    id: 'lf_jar_stash',
    title: 'Forgotten Cash Envelope!',
    description: 'Found a crisp bundle tucked behind the wooden sign from last Saturday!',
    cashBonus: 55,
  },
  {
    id: 'lf_golden_sample',
    title: 'Lucky Golden Spoon!',
    description: 'A shopper loved the sample so much they bought extra and cheered!',
    cashBonus: 45,
    grantsDoubleNext: true,
  },
  {
    id: 'lf_fee_pass',
    title: 'Co-op Thank-You Voucher!',
    description: 'Neighbors thanked you for helping unload with cash and a Free Fee Waiver!',
    cashBonus: 30,
    grantsFeeWaiver: true,
  },
  {
    id: 'lf_big_tip',
    title: 'Early Bird Generosity!',
    description: 'First shopper of the morning said "Keep the change!" with a huge grin.',
    cashBonus: 65,
  },
];

export const MARKET_FEE_QUIPS: string[] = [
  'The organizer arrives with a clipboard, a big smile, and an unnecessarily loud stamp.',
  'Booth rent, power hookup, and the privilege of hearing the same banjo song forty times.',
  'Town Permit #409-B: "Official License to Spread Local Honey Cheer."',
  'City parking patrol waived your ticket only because you smiled and paid right away.',
  'Organizer Dave says: "Cash or card — and yes, I still want a sample later!"',
];
