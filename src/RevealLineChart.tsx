import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import SongCard from "./SongCard";
import InsightCards from "./InsightCards";

interface Track {
  name: string;
  artist: string;
  score: number;
  coverArt: string;
  previewUrl: string | null;
}

interface TrackLike {
  name?: unknown;
  Name?: unknown;
  songName?: unknown;
  title?: unknown;
  artist?: unknown;
  Artist?: unknown;
  artistName?: unknown;
  score?: unknown;
  Score?: unknown;
  value?: unknown;
  coverArt?: unknown;
  CoverArt?: unknown;
  albumArt?: unknown;
  image?: unknown;
  previewUrl?: unknown;
  preview_url?: unknown;
  Rank?: unknown;
}

const DEFAULT_WEEKS: Track[][] = [
  [
    { name: "Real Life", artist: "ear", score: 3.0, coverArt: "https://i.scdn.co/image/ab67616d0000b273468315210da62a4ffda72430", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/3d/f0/9d/3df09d3f-3bbf-408f-3c45-55b1c364313f/mzaf_16146078007982459943.plus.aac.p.m4a" },
    { name: "Between The Bars", artist: "Elliott Smith", score: 2.94, coverArt: "https://i.scdn.co/image/ab67616d0000b2732f3552dc6f9e4e2748c5b8ba", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/2a/8e/d5/2a8ed519-9c7e-7551-2eab-5e37e7e86106/mzaf_4334506789554821027.plus.aac.p.m4a" },
    { name: "Wondering Why", artist: "The Red Clay Strays", score: 2.93, coverArt: "https://i.scdn.co/image/ab67616d0000b27303fd430cb92bf7c49183ab6f", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/8f/ba/c5/8fbac5bf-500d-9113-5aaf-7a729b17c97a/mzaf_11652079901143629201.plus.aac.p.m4a" },
    { name: "scared", artist: "Fred again..", score: 2.87, coverArt: "https://i.scdn.co/image/ab67616d0000b2731d87832deceba9add583fe7f", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/1e/50/ec/1e50ecc4-4b41-ddd3-61fc-d4649088cf89/mzaf_2089158974563835003.plus.aac.p.m4a" },
    { name: "4 Raws", artist: "EsDeeKid", score: 2.84, coverArt: "https://i.scdn.co/image/ab67616d0000b273cff4bd68d5d0dd9a0a748045", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b5/13/8f/b5138f23-e816-8e12-8203-83f6ee2d3ce6/mzaf_8525420916576032268.plus.aac.p.m4a" },
    { name: "Drown", artist: "Microwave", score: 2.81, coverArt: "https://i.scdn.co/image/ab67616d0000b2732a1775af9ce73eae9705dcf4", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/99/b8/ea/99b8ea92-3331-5a1b-bdb4-76a0fc793bcc/mzaf_11899384916762222085.plus.aac.p.m4a" },
    { name: "Playin' In Her Hair", artist: "The-Dream", score: 2.79, coverArt: "https://i.scdn.co/image/ab67616d0000b273c0272c5b4cba114ea0fb9e5c", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/07/7b/38/077b38c1-f7ca-2b1b-c292-d03166072827/mzaf_4132131466644021340.plus.aac.p.m4a" },
    { name: "The Most Dear and The Future", artist: "ear", score: 2.78, coverArt: "https://i.scdn.co/image/ab67616d0000b273468315210da62a4ffda72430", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/4f/c7/0b/4fc70bba-2de4-5102-641c-729f7e91dbb4/mzaf_17976978565607368254.plus.aac.p.m4a" },
    { name: "Look After You", artist: "The Fray", score: 2.74, coverArt: "https://i.scdn.co/image/ab67616d0000b27359b8b957f164ce660919f1f4", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/4b/b1/0d/4bb10dd8-e23f-124e-bad4-5b7bc74693cd/mzaf_8687710178425401423.plus.aac.p.m4a" },
    { name: "ipomoea", artist: "kattta", score: 2.73, coverArt: "https://i.scdn.co/image/ab67616d0000b2736de2639428be2183c9496c5d", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/10/46/ce/1046ce22-cea5-d741-509c-d26570faf203/mzaf_14533964263892862748.plus.aac.p.m4a" },
  ],
  [
    { name: "Real Life", artist: "ear", score: 4.0, coverArt: "https://i.scdn.co/image/ab67616d0000b273468315210da62a4ffda72430", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/3d/f0/9d/3df09d3f-3bbf-408f-3c45-55b1c364313f/mzaf_16146078007982459943.plus.aac.p.m4a" },
    { name: "Between The Bars", artist: "Elliott Smith", score: 3.96, coverArt: "https://i.scdn.co/image/ab67616d0000b2732f3552dc6f9e4e2748c5b8ba", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/2a/8e/d5/2a8ed519-9c7e-7551-2eab-5e37e7e86106/mzaf_4334506789554821027.plus.aac.p.m4a" },
    { name: "Say Yes", artist: "Elliott Smith", score: 3.92, coverArt: "https://i.scdn.co/image/ab67616d0000b2732f3552dc6f9e4e2748c5b8ba", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/b3/64/9d/b3649dfb-eddb-58c1-064b-546d87925bd1/mzaf_16123391355032583049.plus.aac.p.m4a" },
    { name: "Playin' In Her Hair", artist: "The-Dream", score: 3.88, coverArt: "https://i.scdn.co/image/ab67616d0000b273c0272c5b4cba114ea0fb9e5c", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/07/7b/38/077b38c1-f7ca-2b1b-c292-d03166072827/mzaf_4132131466644021340.plus.aac.p.m4a" },
    { name: "scared", artist: "Fred again..", score: 3.81, coverArt: "https://i.scdn.co/image/ab67616d0000b2731d87832deceba9add583fe7f", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/1e/50/ec/1e50ecc4-4b41-ddd3-61fc-d4649088cf89/mzaf_2089158974563835003.plus.aac.p.m4a" },
    { name: "Drown", artist: "Microwave", score: 3.75, coverArt: "https://i.scdn.co/image/ab67616d0000b2732a1775af9ce73eae9705dcf4", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/99/b8/ea/99b8ea92-3331-5a1b-bdb4-76a0fc793bcc/mzaf_11899384916762222085.plus.aac.p.m4a" },
    { name: "4 Raws", artist: "EsDeeKid", score: 3.74, coverArt: "https://i.scdn.co/image/ab67616d0000b273cff4bd68d5d0dd9a0a748045", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b5/13/8f/b5138f23-e816-8e12-8203-83f6ee2d3ce6/mzaf_8525420916576032268.plus.aac.p.m4a" },
    { name: "She Worth the Trouble", artist: "J. Valentine", score: 3.74, coverArt: "https://i.scdn.co/image/ab67616d0000b2738178bba4610750768349d16d", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/9c/ac/87/9cac8799-fe32-7c41-fa2d-2ff28d2afe27/mzaf_11469350883880014228.plus.aac.p.m4a" },
    { name: "Wondering Why", artist: "The Red Clay Strays", score: 3.66, coverArt: "https://i.scdn.co/image/ab67616d0000b27303fd430cb92bf7c49183ab6f", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/8f/ba/c5/8fbac5bf-500d-9113-5aaf-7a729b17c97a/mzaf_11652079901143629201.plus.aac.p.m4a" },
    { name: "The Most Dear and The Future", artist: "ear", score: 3.64, coverArt: "https://i.scdn.co/image/ab67616d0000b273468315210da62a4ffda72430", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/4f/c7/0b/4fc70bba-2de4-5102-641c-729f7e91dbb4/mzaf_17976978565607368254.plus.aac.p.m4a" },
  ],
  [
    { name: "Between The Bars", artist: "Elliott Smith", score: 5.97, coverArt: "https://i.scdn.co/image/ab67616d0000b2732f3552dc6f9e4e2748c5b8ba", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview115/v4/2a/8e/d5/2a8ed519-9c7e-7551-2eab-5e37e7e86106/mzaf_4334506789554821027.plus.aac.p.m4a" },
    { name: "Say Yes", artist: "Elliott Smith", score: 5.95, coverArt: "https://i.scdn.co/image/ab67616d0000b2732f3552dc6f9e4e2748c5b8ba", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/b3/64/9d/b3649dfb-eddb-58c1-064b-546d87925bd1/mzaf_16123391355032583049.plus.aac.p.m4a" },
    { name: "She Worth the Trouble", artist: "J. Valentine", score: 5.85, coverArt: "https://i.scdn.co/image/ab67616d0000b2738178bba4610750768349d16d", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/9c/ac/87/9cac8799-fe32-7c41-fa2d-2ff28d2afe27/mzaf_11469350883880014228.plus.aac.p.m4a" },
    { name: "Real Life", artist: "ear", score: 5.78, coverArt: "https://i.scdn.co/image/ab67616d0000b273468315210da62a4ffda72430", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/3d/f0/9d/3df09d3f-3bbf-408f-3c45-55b1c364313f/mzaf_16146078007982459943.plus.aac.p.m4a" },
    { name: "scared", artist: "Fred again..", score: 5.7, coverArt: "https://i.scdn.co/image/ab67616d0000b2731d87832deceba9add583fe7f", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/1e/50/ec/1e50ecc4-4b41-ddd3-61fc-d4649088cf89/mzaf_2089158974563835003.plus.aac.p.m4a" },
    { name: "Playin' In Her Hair", artist: "The-Dream", score: 5.65, coverArt: "https://i.scdn.co/image/ab67616d0000b273c0272c5b4cba114ea0fb9e5c", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/07/7b/38/077b38c1-f7ca-2b1b-c292-d03166072827/mzaf_4132131466644021340.plus.aac.p.m4a" },
    { name: "Raw Blue", artist: "Whirr", score: 5.59, coverArt: "https://i.scdn.co/image/ab67616d0000b27319a7a09beb4d66f5b3869537", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/6b/d9/06/6bd9060d-04cf-54ce-7c7b-c83989b71021/mzaf_2648028908706570134.plus.aac.p.m4a" },
    { name: "Drown", artist: "Microwave", score: 5.49, coverArt: "https://i.scdn.co/image/ab67616d0000b2732a1775af9ce73eae9705dcf4", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/99/b8/ea/99b8ea92-3331-5a1b-bdb4-76a0fc793bcc/mzaf_11899384916762222085.plus.aac.p.m4a" },
    { name: "snarky", artist: "quannnic", score: 5.47, coverArt: "https://i.scdn.co/image/ab67616d0000b273780766f32cfa6359c93ae2dc", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview116/v4/b4/c2/fc/b4c2fcfa-a76e-ce2d-e2dd-7b12325d8ee8/mzaf_9026973479753635190.plus.aac.p.m4a" },
    { name: "Angeles", artist: "Elliott Smith", score: 5.44, coverArt: "https://i.scdn.co/image/ab67616d0000b2732f3552dc6f9e4e2748c5b8ba", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/e9/0b/4f/e90b4f39-3692-ae16-b9e8-1d174a7c0a64/mzaf_16196991853127565239.plus.aac.p.m4a" },
  ],
  [
    { name: "Praise Jah In The Moonlight", artist: "YG Marley", score: 6.99, coverArt: "https://i.scdn.co/image/ab67616d0000b2739b5a83b5e21faaba83bf17ef", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview126/v4/eb/19/ed/eb19ed41-d748-d24d-134e-0beaddde5249/mzaf_15959109133659147018.plus.aac.p.m4a" },
    { name: "She Worth the Trouble", artist: "J. Valentine", score: 6.92, coverArt: "https://i.scdn.co/image/ab67616d0000b2738178bba4610750768349d16d", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/9c/ac/87/9cac8799-fe32-7c41-fa2d-2ff28d2afe27/mzaf_11469350883880014228.plus.aac.p.m4a" },
    { name: "keep steady", artist: "sosocamo", score: 6.76, coverArt: "https://i.scdn.co/image/ab67616d0000b273f09da6140793f3e9a1ad37ef", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/41/ac/74/41ac74eb-b4ae-fa19-af05-f87b4faf1f84/mzaf_15191548911500541245.plus.aac.p.m4a" },
    { name: "Can't Believe It (feat. Lil' Wayne)", artist: "T-Pain", score: 6.56, coverArt: "https://i.scdn.co/image/ab67616d0000b273eb5982773f34df3fb77eddf0", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview124/v4/01/6c/28/016c285d-28cf-1690-0b95-7bcb3ac57ab2/mzaf_10808027769017475131.plus.aac.p.m4a" },
    { name: "AAA Powerline", artist: "Ecco2k", score: 6.47, coverArt: "https://i.scdn.co/image/ab67616d0000b273e49806ff277ac693976caa97", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview112/v4/99/e5/97/99e59755-b786-26a8-16eb-fb5537bfb97f/mzaf_2261840124907224114.plus.aac.p.m4a" },
    { name: "snarky", artist: "quannnic", score: 6.47, coverArt: "https://i.scdn.co/image/ab67616d0000b273780766f32cfa6359c93ae2dc", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview116/v4/b4/c2/fc/b4c2fcfa-a76e-ce2d-e2dd-7b12325d8ee8/mzaf_9026973479753635190.plus.aac.p.m4a" },
    { name: "Real Life", artist: "ear", score: 6.42, coverArt: "https://i.scdn.co/image/ab67616d0000b273bf6d27f2f6f8a208de3b5b89", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/3d/f0/9d/3df09d3f-3bbf-408f-3c45-55b1c364313f/mzaf_16146078007982459943.plus.aac.p.m4a" },
    { name: "Raw Blue", artist: "Whirr", score: 6.38, coverArt: "https://i.scdn.co/image/ab67616d0000b27319a7a09beb4d66f5b3869537", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/6b/d9/06/6bd9060d-04cf-54ce-7c7b-c83989b71021/mzaf_2648028908706570134.plus.aac.p.m4a" },
    { name: "Tonka", artist: "Yeat", score: 6.29, coverArt: "https://i.scdn.co/image/ab67616d0000b2738bec48cd14271058a813467d", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview112/v4/d0/18/56/d018563f-d3d8-3663-732a-4a12a450989d/mzaf_16282239668692339682.plus.aac.p.m4a" },
    { name: "Drown", artist: "Microwave", score: 6.2, coverArt: "https://i.scdn.co/image/ab67616d0000b2732a1775af9ce73eae9705dcf4", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/99/b8/ea/99b8ea92-3331-5a1b-bdb4-76a0fc793bcc/mzaf_11899384916762222085.plus.aac.p.m4a" },
  ],
  [
    { name: "Praise Jah In The Moonlight", artist: "YG Marley", score: 4.0, coverArt: "https://i.scdn.co/image/ab67616d0000b2739b5a83b5e21faaba83bf17ef", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview126/v4/eb/19/ed/eb19ed41-d748-d24d-134e-0beaddde5249/mzaf_15959109133659147018.plus.aac.p.m4a" },
    { name: "I Don't Think They Love Me", artist: "Chief Keef", score: 3.95, coverArt: "https://i.scdn.co/image/ab67616d0000b273b530b68161dea268c5280609", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d2/31/17/d231176e-c8e3-0c5a-8183-5c54f0cc38db/mzaf_9927807454309072079.plus.aac.p.m4a" },
    { name: "keep steady", artist: "sosocamo", score: 3.93, coverArt: "https://i.scdn.co/image/ab67616d0000b273f09da6140793f3e9a1ad37ef", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/41/ac/74/41ac74eb-b4ae-fa19-af05-f87b4faf1f84/mzaf_15191548911500541245.plus.aac.p.m4a" },
    { name: "Real Life", artist: "ear", score: 3.88, coverArt: "https://i.scdn.co/image/ab67616d0000b273468315210da62a4ffda72430", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/3d/f0/9d/3df09d3f-3bbf-408f-3c45-55b1c364313f/mzaf_16146078007982459943.plus.aac.p.m4a" },
    { name: "Can't Believe It (feat. Lil' Wayne)", artist: "T-Pain", score: 3.84, coverArt: "https://i.scdn.co/image/ab67616d0000b273eb5982773f34df3fb77eddf0", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview124/v4/01/6c/28/016c285d-28cf-1690-0b95-7bcb3ac57ab2/mzaf_10808027769017475131.plus.aac.p.m4a" },
    { name: "other side.", artist: "Brent Faiyaz", score: 3.8, coverArt: "https://i.scdn.co/image/ab67616d0000b273dc56575f4083f8ff10a6981d", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/fd/8d/0d/fd8d0dd3-3e96-6439-c546-f98356c0ea21/mzaf_18148198206133670573.plus.aac.p.m4a" },
    { name: "Theorem", artist: "ear", score: 3.75, coverArt: "https://i.scdn.co/image/ab67616d0000b273468315210da62a4ffda72430", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/47/35/b1/4735b173-ef3b-9b23-74bc-e03eed506f12/mzaf_14915113361412170457.plus.aac.p.m4a" },
    { name: "The Most Dear and The Future", artist: "ear", score: 3.7, coverArt: "https://i.scdn.co/image/ab67616d0000b273468315210da62a4ffda72430", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/4f/c7/0b/4fc70bba-2de4-5102-641c-729f7e91dbb4/mzaf_17976978565607368254.plus.aac.p.m4a" },
    { name: "Secondhand (feat. Rema)", artist: "Don Toliver", score: 3.64, coverArt: "https://i.scdn.co/image/ab67616d0000b27325c28f3c9fbdbab1a88dd619", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/d8/38/a0/d838a072-db15-df92-cf6d-c08287be6337/mzaf_16654264586004554581.plus.aac.p.m4a" },
    { name: "Throw It In", artist: "Lil Wayne", score: 3.62, coverArt: "https://i.scdn.co/image/ab67616d0000b2730ecc76569dda9830ac05be7e", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/ab/e6/d4/abe6d4de-fad4-ad82-859e-8a01ca30fb4b/mzaf_13759134444301498349.plus.aac.p.m4a" },
  ],
  [
    { name: "Praise Jah In The Moonlight", artist: "YG Marley", score: 5.0, coverArt: "https://i.scdn.co/image/ab67616d0000b2739b5a83b5e21faaba83bf17ef", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview126/v4/eb/19/ed/eb19ed41-d748-d24d-134e-0beaddde5249/mzaf_15959109133659147018.plus.aac.p.m4a" },
    { name: "I Don't Think They Love Me", artist: "Chief Keef", score: 4.95, coverArt: "https://i.scdn.co/image/ab67616d0000b273b530b68161dea268c5280609", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d2/31/17/d231176e-c8e3-0c5a-8183-5c54f0cc38db/mzaf_9927807454309072079.plus.aac.p.m4a" },
    { name: "Real Life", artist: "ear", score: 4.88, coverArt: "https://i.scdn.co/image/ab67616d0000b273468315210da62a4ffda72430", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/3d/f0/9d/3df09d3f-3bbf-408f-3c45-55b1c364313f/mzaf_16146078007982459943.plus.aac.p.m4a" },
    { name: "keep steady", artist: "sosocamo", score: 4.87, coverArt: "https://i.scdn.co/image/ab67616d0000b273f09da6140793f3e9a1ad37ef", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/41/ac/74/41ac74eb-b4ae-fa19-af05-f87b4faf1f84/mzaf_15191548911500541245.plus.aac.p.m4a" },
    { name: "Theorem", artist: "ear", score: 4.77, coverArt: "https://i.scdn.co/image/ab67616d0000b273468315210da62a4ffda72430", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/47/35/b1/4735b173-ef3b-9b23-74bc-e03eed506f12/mzaf_14915113361412170457.plus.aac.p.m4a" },
    { name: "I am not a Lyricist", artist: "Baby Keem", score: 4.76, coverArt: "https://i.scdn.co/image/ab67616d0000b27308a27a15cf37664f0dab6ab7", previewUrl: null },
    { name: "other side.", artist: "Brent Faiyaz", score: 4.69, coverArt: "https://i.scdn.co/image/ab67616d0000b273dc56575f4083f8ff10a6981d", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/fd/8d/0d/fd8d0dd3-3e96-6439-c546-f98356c0ea21/mzaf_18148198206133670573.plus.aac.p.m4a" },
    { name: "The Most Dear and The Future", artist: "ear", score: 4.68, coverArt: "https://i.scdn.co/image/ab67616d0000b273468315210da62a4ffda72430", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/4f/c7/0b/4fc70bba-2de4-5102-641c-729f7e91dbb4/mzaf_17976978565607368254.plus.aac.p.m4a" },
    { name: "A.M. 180", artist: "Grandaddy", score: 4.48, coverArt: "https://i.scdn.co/image/ab67616d0000b273d05acb9a8e578b963f3e59bf", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/0c/bd/8d/0cbd8d27-824a-0c32-844e-ac39be7e57a3/mzaf_16181326517010979465.plus.aac.p.m4a" },
    { name: "Macoroni Time", artist: "Chief Keef", score: 4.47, coverArt: "https://i.scdn.co/image/ab67616d0000b273269f8172dd3c903e5f99c193", previewUrl: null },
  ],
  [
    { name: "I Don't Think They Love Me", artist: "Chief Keef", score: 2.99, coverArt: "https://i.scdn.co/image/ab67616d0000b273b530b68161dea268c5280609", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d2/31/17/d231176e-c8e3-0c5a-8183-5c54f0cc38db/mzaf_9927807454309072079.plus.aac.p.m4a" },
    { name: "Real Life", artist: "ear", score: 2.96, coverArt: "https://i.scdn.co/image/ab67616d0000b273468315210da62a4ffda72430", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/3d/f0/9d/3df09d3f-3bbf-408f-3c45-55b1c364313f/mzaf_16146078007982459943.plus.aac.p.m4a" },
    { name: "I am not a Lyricist", artist: "Baby Keem", score: 2.92, coverArt: "https://i.scdn.co/image/ab67616d0000b27308a27a15cf37664f0dab6ab7", previewUrl: null },
    { name: "Theorem", artist: "ear", score: 2.89, coverArt: "https://i.scdn.co/image/ab67616d0000b273468315210da62a4ffda72430", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/47/35/b1/4735b173-ef3b-9b23-74bc-e03eed506f12/mzaf_14915113361412170457.plus.aac.p.m4a" },
    { name: "keep steady", artist: "sosocamo", score: 2.87, coverArt: "https://i.scdn.co/image/ab67616d0000b273f09da6140793f3e9a1ad37ef", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/41/ac/74/41ac74eb-b4ae-fa19-af05-f87b4faf1f84/mzaf_15191548911500541245.plus.aac.p.m4a" },
    { name: "Kant changë", artist: "Yeat", score: 2.82, coverArt: "https://i.scdn.co/image/ab67616d0000b2737f18c4658caa4a3d47f2d978", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview122/v4/b7/2d/7f/b72d7fab-2006-ac99-e9f8-55c0ac125264/mzaf_3617543607033085057.plus.aac.p.m4a" },
    { name: "The Most Dear and The Future", artist: "ear", score: 2.82, coverArt: "https://i.scdn.co/image/ab67616d0000b273468315210da62a4ffda72430", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/4f/c7/0b/4fc70bba-2de4-5102-641c-729f7e91dbb4/mzaf_17976978565607368254.plus.aac.p.m4a" },
    { name: "Stacy", artist: "bbpue", score: 2.78, coverArt: "https://i.scdn.co/image/ab67616d0000b273cac5562d448b1aa9b6981b85", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/01/b9/cd/01b9cdd2-ae68-2c02-8976-12ea41c5c6a2/mzaf_15080206857250674244.plus.aac.p.m4a" },
    { name: "A.M. 180", artist: "Grandaddy", score: 2.75, coverArt: "https://i.scdn.co/image/ab67616d0000b273d05acb9a8e578b963f3e59bf", previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/0c/bd/8d/0cbd8d27-824a-0c32-844e-ac39be7e57a3/mzaf_16181326517010979465.plus.aac.p.m4a" },
    { name: "Macoroni Time", artist: "Chief Keef", score: 2.69, coverArt: "https://i.scdn.co/image/ab67616d0000b273269f8172dd3c903e5f99c193", previewUrl: null },
  ]
];


function getAllTracks(weeks: Track[][]) {
  const map = new Map<string, { artist: string; coverArt: string; previewUrl: string | null }>();
  weeks.forEach(w => w.forEach(t => {
    if (!map.has(t.name)) map.set(t.name, { artist: t.artist, coverArt: t.coverArt, previewUrl: t.previewUrl });
  }));
  return map;
}

function getTrackMeta(weeks: Track[][], name: string) {
  for (const week of weeks) {
    const track = week.find((item) => item.name === name);
    if (track) {
      return {
        songName: track.name,
        artist: track.artist,
        coverArt: track.coverArt,
        previewUrl: track.previewUrl,
      };
    }
  }

  return null;
}

function rankAt(weeks: Track[][], name: string, wi: number): number | null {
  if (wi < 0 || wi >= weeks.length) return null;
  const idx = weeks[wi].findIndex(t => t.name === name);
  return idx === -1 ? null : idx + 1;
}

function normalizeTrack(input: unknown): Track | null {
  if (!input || typeof input !== "object") return null;

  const raw = input as TrackLike;
  const name = typeof raw.name === "string"
    ? raw.name
    : typeof raw.Name === "string"
      ? raw.Name
    : typeof raw.songName === "string"
      ? raw.songName
      : typeof raw.title === "string"
        ? raw.title
        : null;

  if (!name) return null;

  return {
    name,
    artist: typeof raw.artist === "string"
      ? raw.artist
      : typeof raw.Artist === "string"
        ? raw.Artist
      : typeof raw.artistName === "string"
        ? raw.artistName
        : "Unknown Artist",
    score: typeof raw.score === "number"
      ? raw.score
      : typeof raw.Score === "number"
        ? raw.Score
      : typeof raw.value === "number"
        ? raw.value
        : 0,
    coverArt: typeof raw.coverArt === "string"
      ? raw.coverArt
      : typeof raw.CoverArt === "string"
        ? raw.CoverArt
      : typeof raw.albumArt === "string"
        ? raw.albumArt
        : typeof raw.image === "string"
          ? raw.image
          : "",
    previewUrl: typeof raw.previewUrl === "string"
      ? raw.previewUrl
      : typeof raw.preview_url === "string"
        ? raw.preview_url
        : null,
  };
}

function normalizeWeeksData(data: unknown): Track[][] | null {
  if (Array.isArray(data)) {
    if (data.every((week) => Array.isArray(week))) {
      const weeks = data
        .map((week) => week.map(normalizeTrack).filter((track): track is Track => track !== null))
        .filter((week) => week.length > 0);
      return weeks.length > 0 ? weeks : null;
    }

    const singleWeek = data.map(normalizeTrack).filter((track): track is Track => track !== null);
    return singleWeek.length > 0 ? [singleWeek] : null;
  }

  if (data && typeof data === "object") {
    const values = Object.values(data);
    if (values.every((week) => Array.isArray(week))) {
      const weeks = values
        .map((week) => week.map(normalizeTrack).filter((track): track is Track => track !== null))
        .filter((week) => week.length > 0);
      return weeks.length > 0 ? weeks : null;
    }
  }

  return null;
}

const PALETTE = [
  "#ff6b6b","#ffd93d","#6bcb77","#4d96ff","#f4a261",
  "#c77dff","#48cae4","#f72585","#06d6a0","#fb8500",
  "#e8a87c","#85cdca","#e27d60","#41b3a3","#c38d9e",
  "#a8dadc","#f1c0e8","#cfbaf0","#90dbf4","#ffb347",
];
const colorMap = new Map<string, string>();
let ci = 0;
function getColor(name: string) {
  if (!colorMap.has(name)) colorMap.set(name, PALETTE[ci++ % PALETTE.length]);
  return colorMap.get(name)!;
}

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

const MARGIN = { top: 24, right: 80, bottom: 44, left: 48 };
const ART = 26;
const ANIM_MS = 1500;

export default function RevealLineChart() {
  const svgRef       = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [weeks, setWeeks] = useState<Track[][]>(DEFAULT_WEEKS);
  const allTracks = useMemo(() => getAllTracks(weeks), [weeks]);
  const weekCount = weeks.length;

  // All animation state in refs — zero re-renders during animation
  const progressRef  = useRef(0);
  const targetRef    = useRef(0);
  const animFromRef  = useRef(0);
  const animStartRef = useRef<number | null>(null);
  const rafRef       = useRef<number | null>(null);
  const playingRef   = useRef(false);
  const autoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insightsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoveredRef   = useRef<string | null>(null);
  const dimsRef      = useRef({ W: 900, H: 500, iW: 772, iH: 432 });

  // Minimal React state only for UI labels
  const [displayWeek, setDisplayWeek] = useState(0);
  const [playing, setPlaying]         = useState(false);
  const [, setHovered]                = useState<string | null>(null);
  const [insightsPromptVisible, setInsightsPromptVisible] = useState(false);
  const [showInsights, setShowInsights] = useState(false);
  const [selectedSong, setSelectedSong] = useState<{
    name: string;
    artist: string;
    coverArt: string;
    previewUrl: string | null;
    score?: number | null;
    rank?: number | null;
  } | null>(null);
  const chartRoyaltyTrack = useMemo(() => getTrackMeta(weeks, "Real Life"), [weeks]);
  const longestStreakTrack = useMemo(() => getTrackMeta(weeks, "Drown"), [weeks]);
  const undisputedTrack = useMemo(() => getTrackMeta(weeks, "Praise Jah In The Moonlight"), [weeks]);
  const comebackKidTrack = useMemo(() => getTrackMeta(weeks, "keep steady"), [weeks]);
  // ── Build scales (memoised in ref) ──────────────────────────────────────
  const scales = useRef({ x: d3.scaleLinear(), y: d3.scaleLinear() });

  useEffect(() => {
    const loadWeeks = async () => {
      try {
        const response = await fetch("/api/databyweek", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const data = await response.json() as unknown;
        const normalizedWeeks = normalizeWeeksData(data);
        if (normalizedWeeks) {
          setWeeks(normalizedWeeks);
        } else {
          console.error("Weekly chart data had an unexpected shape", data);
        }
      } catch (error) {
        console.error("Failed to load weekly chart data", error);
      }
    };

    void loadWeeks();
  }, []);

  useEffect(() => {
    progressRef.current = 0;
    targetRef.current = 0;
    animFromRef.current = 0;
    animStartRef.current = null;
    playingRef.current = false;
    setPlaying(false);
    setDisplayWeek(0);
    setInsightsPromptVisible(false);
    setShowInsights(false);
    setSelectedSong(null);
    hoveredRef.current = null;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
    if (insightsTimerRef.current) clearTimeout(insightsTimerRef.current);
  }, [weeks]);

  useEffect(() => {
    if (insightsTimerRef.current) {
      clearTimeout(insightsTimerRef.current);
      insightsTimerRef.current = null;
    }

    if (displayWeek !== weekCount - 1) {
      setInsightsPromptVisible(false);
      setShowInsights(false);
      return;
    }

    if (!showInsights) {
      setInsightsPromptVisible(false);
      insightsTimerRef.current = setTimeout(() => {
        setInsightsPromptVisible(true);
      }, 10000);
    }
  }, [displayWeek, weekCount]);

  useEffect(() => {
    return () => {
      if (insightsTimerRef.current) clearTimeout(insightsTimerRef.current);
    };
  }, []);

  // ── One-time SVG scaffold ────────────────────────────────────────────────
  useEffect(() => {
    const init = () => {
    if (!svgRef.current || !containerRef.current) return;
    const W  = Math.max(containerRef.current.getBoundingClientRect().width, 600);
    const H  = 500;
    const iW = W - MARGIN.left - MARGIN.right;
    const iH = H - MARGIN.top - MARGIN.bottom;
    dimsRef.current = { W, H, iW, iH };

    scales.current.x = d3.scaleLinear().domain([0, weekCount - 1]).range([0, iW]);
    scales.current.y = d3.scaleLinear().domain([0.5, 10.5]).range([0, iH]);

    const svg = d3.select(svgRef.current).attr("width", W).attr("height", H);
    svg.selectAll("*").remove();

    svg.append("defs").append("clipPath").attr("id", "chart-clip")
      .append("rect").attr("width", iW).attr("height", iH + 2);

    const root = svg.append("g").attr("class", "root")
      .attr("transform", `translate(${MARGIN.left},${MARGIN.top})`);

    root.append("g").attr("class", "grid");
    root.append("g").attr("class", "lines-group").attr("clip-path", "url(#chart-clip)");
    root.append("g").attr("class", "dots-group");
    root.append("g").attr("class", "x-axis").attr("transform", `translate(0,${iH})`);
    root.append("g").attr("class", "y-axis");
    root.append("line").attr("class", "now-line")
      .attr("stroke", "rgba(255,255,255,0.15)").attr("stroke-dasharray", "4,6")
      .attr("y1", 0).attr("y2", iH);

    const { x: xs, y: ys } = scales.current;

    // Grid
    root.select("g.grid")
      .selectAll("line").data(d3.range(1, 11)).join("line")
      .attr("x1", 0).attr("x2", iW)
      .attr("y1", (d: number) => ys(d)).attr("y2", (d: number) => ys(d))
      .attr("stroke", "rgba(255,255,255,0.04)").attr("stroke-dasharray", "3,6");

    // X axis
    root.select("g.x-axis")
      .call(d3.axisBottom(xs).ticks(weekCount).tickFormat((d: number) => `Wk ${+d + 1}`))
      .call((g: any) => {
        g.select(".domain").attr("stroke", "rgba(255,255,255,0.08)");
        g.selectAll(".tick line").attr("stroke", "rgba(255,255,255,0.08)");
        g.selectAll(".tick text").attr("fill", "#444")
          .style("font-family", "'DM Mono', monospace").style("font-size", "11px");
      });

    // Y axis
    root.select("g.y-axis")
      .call(d3.axisLeft(ys).tickValues(d3.range(1, 11)).tickFormat((d: number) => `#${d}`))
      .call((g: any) => {
        g.select(".domain").remove();
        g.selectAll(".tick line").remove();
        g.selectAll(".tick text").attr("fill", "#333")
          .style("font-family", "'DM Mono', monospace").style("font-size", "11px");
      });

    // Pre-create one SVG element per track (lines + dot groups)
    const linesG = root.select("g.lines-group");
    const dotsG  = root.select("g.dots-group");
    const defs   = svg.select("defs");

    allTracks.forEach((meta, name) => {
      const safeId = name.replace(/[^a-zA-Z0-9]/g, "_");

      // Line path
      linesG.append("path")
        .attr("data-track", name).attr("fill", "none")
        .attr("stroke", getColor(name)).attr("stroke-linecap", "round")
        .attr("stroke-linejoin", "round").attr("opacity", 0);

      // Clip for art
      defs.append("clipPath").attr("id", `clip-${safeId}`)
        .append("rect").attr("width", ART).attr("height", ART).attr("rx", 4);

      // Dot + art group
      const g = dotsG.append("g").attr("data-track", name).style("opacity", 0)
        .style("pointer-events", "none")
        .style("cursor", "pointer")
        .on("mouseenter", () => { hoveredRef.current = name; setHovered(name); })
        .on("mouseleave", () => { hoveredRef.current = null; setHovered(null); })
        .on("click", () => {
          const lastWeek = weeks[weekCount - 1];
          const track = lastWeek.find(t => t.name === name);
          setSelectedSong({
            name,
            artist: meta.artist,
            coverArt: meta.coverArt,
            previewUrl: meta.previewUrl ?? null,
            score: track?.score ?? null,
          });
        });
          

      g.append("circle").attr("class", "dot").attr("r", 5)
        .attr("fill", getColor(name)).attr("stroke", "#0f0f11").attr("stroke-width", 1.5);

      g.append("line").attr("class", "leader")
        .attr("stroke", getColor(name)).attr("stroke-width", 1)
        .attr("stroke-dasharray", "2,4").attr("opacity", 0);

      g.append("image").attr("class", "art")
        .attr("href", meta.coverArt)
        .attr("width", ART).attr("height", ART)
        .attr("clip-path", `url(#clip-${safeId})`)
        .attr("preserveAspectRatio", "xMidYMid slice");

      g.append("rect").attr("class", "art-border")
        .attr("width", ART).attr("height", ART).attr("rx", 4)
        .attr("fill", "none").attr("stroke", getColor(name))
        .attr("stroke-width", 1.5).attr("opacity", 0.5);

      g.append("text").attr("class", "label-name")
        .attr("text-anchor", "middle").attr("fill", getColor(name))
        .style("font-family", "'DM Sans', sans-serif")
        .style("font-size", "10px").style("font-weight", "600");
    });
    }; // end init
    const t = setTimeout(init, 50);
    return () => clearTimeout(t);
  }, [allTracks, setHovered, weekCount, weeks]);

  // ── Core draw — runs every rAF frame ─────────────────────────────────────
  const draw = useCallback((progress: number) => {
    if (!svgRef.current) return;
    const { x: xs, y: ys } = scales.current;

    const floorW = Math.floor(progress);
    const fracT  = progress - floorW;
    const cappedProgress = Math.min(progress, weekCount - 1);

    const svg  = d3.select(svgRef.current);
    const root = svg.select("g.root");

    // "Now" vertical line
    root.select("line.now-line").attr("x1", xs(cappedProgress)).attr("x2", xs(cappedProgress));

    // Interpolated rank at fractional progress
    function interpRank(name: string): number | null {
      const r0 = rankAt(weeks, name, floorW);
      const r1 = rankAt(weeks, name, floorW + 1);
      if (r0 === null && r1 === null) return null;
      if (r0 === null) return r1;
      if (r1 === null) return r0;
      return r0 + (r1 - r0) * fracT;
    }

    // Active tracks at this moment (with fade alpha)
    const activeNow: { name: string; rank: number; alpha: number }[] = [];
    allTracks.forEach((_, name) => {
      const r0 = rankAt(weeks, name, floorW);
      const r1 = rankAt(weeks, name, floorW + 1);
      const iRank = interpRank(name);
      if (iRank === null) return;
      let alpha = 1;
      if (r0 === null) alpha = fracT;          // fade in
      else if (r1 === null) alpha = 1 - fracT; // fade out
      activeNow.push({ name, rank: iRank, alpha });
    });

    // ── Line paths ─────────────────────────────────────────────────────────
    const lineGen = d3.line()
      .x((d: [number, number]) => d[0]).y((d: [number, number]) => d[1])
      .curve(d3.curveCatmullRom.alpha(0.5));

    allTracks.forEach((_, name) => {
      const isHov    = hoveredRef.current === name;
      const isActive = activeNow.some(a => a.name === name);
      const path     = root.select(`g.lines-group path[data-track="${CSS.escape(name)}"]`);

      // Collect all revealed integer points
      const pts: [number, number][] = [];
      for (let w = 0; w <= Math.min(floorW, weekCount - 1); w++) {
        const r = rankAt(weeks, name, w);
        if (r !== null) pts.push([xs(w), ys(r)]);
      }
      // Add live interpolated tip
      const tipRank = interpRank(name);
      if (tipRank !== null && fracT > 0 && floorW < weekCount - 1) {
        pts.push([xs(cappedProgress), ys(tipRank)]);
      }

      if (pts.length === 0) { path.attr("opacity", 0); return; }

      const baseOpacity = hoveredRef.current
        ? (isHov ? 1 : 0.05)
        : (isActive ? 0.82 : 0.15);

      path
        .attr("d", pts.length > 1 ? lineGen(pts)! : `M${pts[0][0]},${pts[0][1]}`)
        .attr("stroke-width", isHov ? 3.5 : 2)
        .attr("opacity", baseOpacity);
    });

    // ── Dots + album art labels ────────────────────────────────────────────
    const sorted    = [...activeNow].sort((a, b) => a.rank - b.rank);
    const resolvedY = sorted.map((d) => clamp(ys(d.rank) - ART / 2, 0, dimsRef.current.iH - ART));
    const OFFSET_X  = 10;

    sorted.forEach((d, i) => {
      const safeId = d.name.replace(/[^a-zA-Z0-9]/g, "_");
      const g      = root.select(`g.dots-group g[data-track="${CSS.escape(d.name)}"]`);
      if (g.empty()) return;

      const isHov   = hoveredRef.current === d.name;
      const dotX    = xs(cappedProgress);
      const dotY    = ys(d.rank);
      const labelY  = resolvedY[i];
      const labelX  = dotX + OFFSET_X;
      const hasGap  = Math.abs(dotY - (labelY + ART / 2)) > 8;
      const alpha   = hoveredRef.current ? (isHov ? 1 : 0.06) : d.alpha;
      const label   = d.name;

      g.style("opacity", alpha);
      g.style("pointer-events", alpha > 0.001 ? "auto" : "none");

      g.select("circle.dot")
        .attr("cx", dotX).attr("cy", dotY).attr("r", isHov ? 7 : 5);

      g.select("line.leader")
        .attr("x1", dotX + 6).attr("y1", dotY)
        .attr("x2", labelX).attr("y2", labelY + ART / 2)
        .attr("opacity", hasGap ? 0.35 : 0);

      // move clip rect
      svg.select(`#clip-${safeId} rect`).attr("x", labelX).attr("y", labelY);

      g.select("image.art").attr("x", labelX).attr("y", labelY);
      g.select("rect.art-border")
        .attr("x", labelX).attr("y", labelY).attr("opacity", isHov ? 1 : 0.45);

      g.select("text.label-name")
        .text(label)
        .attr("x", labelX + ART / 2)
        .attr("y", labelY + ART + 11);
    });

    // Hide inactive tracks
    allTracks.forEach((_, name) => {
      if (!activeNow.some(a => a.name === name)) {
        root.select(`g.dots-group g[data-track="${CSS.escape(name)}"]`)
          .style("opacity", 0)
          .style("pointer-events", "none");
      }
    });
  }, [allTracks, weekCount, weeks]);

  // ── Animate to a target week ──────────────────────────────────────────────
  const animateTo = useCallback((target: number) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (autoTimerRef.current) clearTimeout(autoTimerRef.current);

    targetRef.current    = target;
    animFromRef.current  = progressRef.current;
    animStartRef.current = null;

    const step = (ts: number) => {
      if (animStartRef.current === null) animStartRef.current = ts;
      const rawT   = Math.min((ts - animStartRef.current) / ANIM_MS, 1);
      const easedT = easeInOut(rawT);

      progressRef.current = animFromRef.current + (target - animFromRef.current) * easedT;
      draw(progressRef.current);

      if (rawT < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        progressRef.current = target;
        draw(target);
        setDisplayWeek(target);

        if (playingRef.current && target < weekCount - 1) {
          autoTimerRef.current = setTimeout(() => animateTo(target + 1), 400);
        } else if (target >= weekCount - 1) {
          playingRef.current = false;
          setPlaying(false);
        }
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [draw]);

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
  }, []);

  // ── Control handlers ──────────────────────────────────────────────────────
  const goTo = (w: number) => {
    playingRef.current = false;
    setPlaying(false);
    animateTo(w);
  };

  const togglePlay = () => {
    const next = !playingRef.current;
    playingRef.current = next;
    setPlaying(next);
    if (next) {
      const from = targetRef.current >= weekCount - 1 ? 0 : targetRef.current + 1;
      if (targetRef.current >= weekCount - 1) {
        progressRef.current = 0;
        targetRef.current   = 0;
        setDisplayWeek(0);
      }
      animateTo(from);
    } else {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
    }
  };

  return (
    <div className="rlc-shell" style={{ minHeight: "100vh", width: "100%", boxSizing: "border-box", background: "#0f0f11", display: "flex", flexDirection: "column", alignItems: "center", padding: "48px 24px 64px", fontFamily: "'DM Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&family=Playfair+Display:ital,wght@0,700;1,400&display=swap" rel="stylesheet" />
      <style>{`
        .rlc-main {
          transition: gap 0.65s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .rlc-side-shell {
          flex: 0 0 auto;
          overflow: hidden;
          transition: width 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease;
        }

        .rlc-side-shell[data-open="false"] {
          width: 0 !important;
          opacity: 0;
          pointer-events: none;
        }

        .rlc-side-shell[data-open="true"] {
          opacity: 1;
        }

        .rlc-side-content {
          width: 360px;
          transform: translateX(-26px);
          opacity: 0;
          transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease;
        }

        .rlc-side-shell[data-open="true"] .rlc-side-content {
          transform: translateX(0);
          opacity: 1;
        }

        .rlc-chart {
          min-width: 0;
          transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease;
        }

        .rlc-chart.with-side {
          transform: translateX(8px);
        }

        .rlc-prompt {
          animation: rlcPromptIn 0.8s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @keyframes rlcPromptIn {
          from {
            opacity: 0;
            transform: translateY(18px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media (max-width: 980px) {
          .rlc-shell {
            padding: 36px 18px 52px !important;
          }

          .rlc-main {
            flex-direction: column;
            align-items: stretch !important;
          }

          .rlc-side {
            width: 100% !important;
            max-width: 520px;
            margin: 0 auto;
          }

          .rlc-side-shell[data-open="true"] {
            width: 100% !important;
          }

          .rlc-side-content {
            width: 100%;
          }

          .rlc-chart {
            width: 100%;
            transform: none !important;
          }

          .rlc-controls {
            flex-wrap: wrap;
            justify-content: center;
          }
        }

        @media (max-width: 640px) {
          .rlc-shell {
            padding: 28px 14px 42px !important;
          }

          .rlc-heading {
            margin-bottom: 28px !important;
          }

          .rlc-prompt {
            min-height: 220px !important;
            padding: 22px 18px !important;
          }

          .rlc-prompt-title {
            font-size: 28px !important;
          }

          .rlc-prompt-copy {
            max-width: none !important;
            font-size: 13px !important;
          }

          .rlc-chart {
            padding: 20px 14px !important;
          }

          .rlc-controls {
            gap: 10px !important;
            margin-top: 28px !important;
          }

          .rlc-controls button {
            min-width: auto !important;
          }

          .rlc-weekbar,
          .rlc-weeklabels {
            max-width: 100% !important;
          }

          .rlc-weeklabels {
            gap: 8px;
            flex-wrap: wrap;
            justify-content: center !important;
          }
        }
      `}</style>

      <div className="rlc-heading" style={{ textAlign: "center", marginBottom: 40 }}>
        <div style={{ fontSize: 10, letterSpacing: 6, textTransform: "uppercase", color: "#e8a87c", marginBottom: 12 }}>Caleb's Listening History</div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(26px,5vw,46px)", fontWeight: 700, color: "#f0ede8", margin: "0 0 10px", lineHeight: 1.1 }}>
          Caleb's Listening History
        </h1>
        <p style={{ color: "#3a3a3a", fontSize: 12, letterSpacing: 3, margin: 0 }}>
          TOP 10 · RANK OVER TIME · WEEK {displayWeek + 1} OF {weekCount}
        </p>
      </div>

      <div className="rlc-main" style={{ display: "flex", alignItems: "flex-start", gap: 20, width: "100%", maxWidth: 980 }}>
  
      {/* Cards on the left — gated behind a reveal prompt */}
      {displayWeek === weekCount - 1 && (
        <div className="rlc-side-shell" data-open={insightsPromptVisible || showInsights ? "true" : "false"} style={{ width: insightsPromptVisible || showInsights ? 360 : 0 }}>
          <div className="rlc-side-content rlc-side">
      {!showInsights && insightsPromptVisible && (
          <button
            className="rlc-prompt"
            onClick={() => {
              setInsightsPromptVisible(true);
              setShowInsights(true);
            }}
            style={{
              width: "100%",
              minHeight: 260,
              padding: "28px 24px",
              borderRadius: 22,
              border: "1px solid rgba(232,168,124,0.18)",
              background: "linear-gradient(180deg, rgba(232,168,124,0.12) 0%, rgba(255,255,255,0.03) 100%)",
              boxShadow: "0 28px 60px rgba(0,0,0,0.32)",
              color: "#f0ede8",
              cursor: "pointer",
              textAlign: "left",
              transition: "transform 0.2s ease, border-color 0.2s ease, background 0.2s ease",
            }}
          >
            <div style={{ fontSize: 10, letterSpacing: 5, textTransform: "uppercase", color: "#e8a87c", marginBottom: 18 }}>
              Final Reveal
            </div>
            <div className="rlc-prompt-title" style={{ fontFamily: "'Playfair Display', serif", fontSize: 34, lineHeight: 1.05, marginBottom: 14 }}>
              Your insights are ready
            </div>
            <p className="rlc-prompt-copy" style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: "rgba(240,237,232,0.58)", maxWidth: 260 }}>
              See the biggest patterns from your listening history, including streaks, re-entries, and chart royalty.
            </p>
            <div style={{ marginTop: 26, display: "inline-flex", alignItems: "center", gap: 10, color: "#0f0f11", background: "#e8a87c", borderRadius: 999, padding: "12px 18px", fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>
              Click to view
              <span style={{ fontSize: 14 }}>→</span>
            </div>
          </button>
      )}

      {showInsights && chartRoyaltyTrack && longestStreakTrack && undisputedTrack && comebackKidTrack && (
      <InsightCards data={{
        chartRoyalty: {
          track: chartRoyaltyTrack,
          weeksAtNumber1: 4
        },
        longestStreak: {
          track: longestStreakTrack,
          weeks: 6, startWeek: 1, endWeek: 6
        },
        undisputed: {
          track: undisputedTrack,
          consecutiveWeeks: 3, startWeek: 4, endWeek: 6
        },
        comebackKid: {
          track: comebackKidTrack,
          reEntries: 2
        },
      }} />
      )}
          </div>
        </div>
      )}

      {/* Chart on the right */}
      <div className={`rlc-chart ${(insightsPromptVisible || showInsights) && displayWeek === weekCount - 1 ? "with-side" : ""}`} ref={containerRef} style={{ flex: 1, background: "rgba(255,255,255,0.015)", borderRadius: 20, padding: "28px 20px", border: "1px solid rgba(255,255,255,0.04)", boxShadow: "0 40px 80px rgba(0,0,0,0.5)" }}>
        <svg ref={svgRef} style={{ display: "block", overflow: "visible" }} />
      </div>

    </div>

      <div className="rlc-controls" style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 36 }}>
        <button onClick={() => goTo(0)} disabled={displayWeek === 0} style={ghostBtn(displayWeek === 0)}>↺ Reset</button>
        <button onClick={() => goTo(Math.max(0, targetRef.current - 1))} disabled={displayWeek === 0} style={ghostBtn(displayWeek === 0)}>‹ Prev</button>
        <button onClick={togglePlay} style={{
          background: playing ? "rgba(232,168,124,0.15)" : "#e8a87c",
          color: playing ? "#e8a87c" : "#0f0f11",
          border: playing ? "1px solid #e8a87c" : "none",
          borderRadius: 100, padding: "13px 40px", fontSize: 12, fontWeight: 700,
          letterSpacing: 3, textTransform: "uppercase" as const, cursor: "pointer", minWidth: 120,
          transition: "all 0.2s ease",
        }}>{playing ? "⏸ Pause" : "▶ Play"}</button>
        <button onClick={() => goTo(Math.min(weekCount - 1, targetRef.current + 1))} disabled={displayWeek === weekCount - 1} style={ghostBtn(displayWeek === weekCount - 1)}>Next ›</button>
      </div>

      <div className="rlc-weekbar" style={{ width: "100%", maxWidth: 980, marginTop: 24, display: "flex", gap: 4 }}>
        {weeks.map((_, i) => (
          <button key={i} onClick={() => goTo(i)} style={{
            flex: 1, height: 3, border: "none", borderRadius: 100, padding: 0, cursor: "pointer",
            background: i <= displayWeek ? "#e8a87c" : "rgba(255,255,255,0.08)",
            transition: "background 0.4s ease",
          }} />
        ))}
      </div>
      <div className="rlc-weeklabels" style={{ width: "100%", maxWidth: 980, display: "flex", justifyContent: "space-between", marginTop: 8 }}>
        {weeks.map((_, i) => (
          <span key={i} style={{ fontSize: 10, color: i === displayWeek ? "#e8a87c" : "#2a2a2a", letterSpacing: 1, fontFamily: "'DM Mono', monospace", transition: "color 0.3s ease" }}>Wk {i + 1}</span>
        ))}
      </div>
      <SongCard song={selectedSong} onClose={() => setSelectedSong(null)} /> 
    </div>
  );
}

function ghostBtn(disabled: boolean) {
  return {
    background: "transparent", color: disabled ? "#2a2a2a" : "#555",
    border: `1px solid ${disabled ? "#1e1e1e" : "#2a2a2a"}`, borderRadius: 100,
    padding: "10px 22px", fontSize: 11, letterSpacing: 2,
    textTransform: "uppercase" as const, cursor: disabled ? "not-allowed" : "pointer",
  };
}
