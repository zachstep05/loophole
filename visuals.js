// Each source stores its Unsplash image, page and photographer.
const shots=[["photo-1760822600398-748ed5e8d397", "https://unsplash.com/photos/freshly-baked-bread-displayed-on-shelves-at-a-bakery-QApOaJCcr8g", "Tanya Barrow"],
["photo-1632747822805-445847f6a45d", "https://unsplash.com/photos/a-row-of-bikes-parked-on-the-side-of-a-street-Iwx6CyVHbQA", "Deniz Demirci"],
["photo-1713610480144-b7fbc9d9069a", "https://unsplash.com/photos/a-person-holding-a-pink-ticket-in-their-hand-0tbOp2xCdcY", "Vanburn Gonsalves"],
["photo-1792036685731-b4f93ce107dd", "https://unsplash.com/photos/stack-of-old-colorful-books-oDkZ4eCe9oQ", "Reza Madani"],
["photo-1758270705482-cee87ea98738", "https://unsplash.com/photos/students-talking-in-a-lecture-hall-classroom-T9yehHSvLL4", "Vitaly Gariev"],
["photo-1758810410268-5e9d85b60065", "https://unsplash.com/photos/couple-toasts-with-champagne-at-outdoor-wedding-reception-2ns1qoFTP-o", "Pedro Pulido"],
["photo-1788789976415-a68bdd4eac6d", "https://unsplash.com/photos/airplane-landing-on-runway-at-dusk-7qEMRr_LDaA", "carmen dominguez"],
["photo-1793477597014-6381c7e8da58", "https://unsplash.com/photos/swimming-pool-at-lush-mediterranean-resort-wginFT5wUAQ", "Jeffrey Eisen"],
["photo-1767794061091-a951676f41b7", "https://unsplash.com/photos/people-dining-at-outdoor-cafe-on-sunny-day-SCq2vAYSLmA", "Antoine Pouligny"],
["photo-1763358991294-64bdfce653d5", "https://unsplash.com/photos/large-cruise-ship-sailing-on-the-ocean-at-sunset-QKET-Erggbc", "boris misevic"],
["photo-1753563822489-c41d52a58744", "https://unsplash.com/photos/a-motorcyclist-races-around-a-corner-on-the-track-d4x-a7zsVcY", "Mario Amé"],
["photo-1774905175014-5f9de3e9c2d1", "https://unsplash.com/photos/golf-carts-on-a-lush-green-golf-course-with-houses-JRBsmlLWMDw", "Y S"],
["photo-1777715329470-49ee046dd186", "https://unsplash.com/photos/stadium-filled-with-spectators-during-a-sunny-day-event-SXoH9CbWo6A", "Tanya Barrow"],
["photo-1713514116766-d9be318edaf8", "https://unsplash.com/photos/an-empty-theater-with-red-curtains-and-seats-25OeoEKoNP8", "Richard Heinen"],
["photo-1773217509556-d64efab5f150", "https://unsplash.com/photos/various-coats-and-jackets-hanging-on-a-closet-rack-Byk1g2DPQcI", "Kamilla Isalieva"],
["photo-1781871670335-660e05ae7406", "https://unsplash.com/photos/a-smartphone-on-a-laptop-with-coffee-notebook-and-pen-fcNMuWbM5MQ", "Ngital"],
["photo-1556339979-d7548eaf2401", "https://unsplash.com/photos/yellow-taxi-cab-on-a-street-kvK4Fy1OW4k", "Freddy G"],
["photo-1745420052527-a75fcc6aba58", "https://unsplash.com/photos/bottles-being-filled-on-an-automated-production-line-GiuvVfcNFzY", "Mina Rad"],
["photo-1764367681572-9a3788a920de", "https://unsplash.com/photos/classic-car-driving-on-road-at-sunset-FO3OsRoMzOI", "Macavei Alex"],
["photo-1592085198739-ffcad7f36b54", "https://unsplash.com/photos/warehouse-shelving-with-stacked-boxes-yqu6tJkSQ_k", "Arno Senoner"],
["photo-1794675077624-cba660eb9ac0", "https://unsplash.com/photos/suitcase-in-airport-terminal-0snSnMRjR4c", "Joey Huang"],
["photo-1770321119306-a9d673e485fa", "https://unsplash.com/photos/modern-apartment-building-with-many-windows-and-balconies-T0GznEszET8", "Werapinthorn Jaijan"],
["photo-1782994978937-8850e95d7633", "https://unsplash.com/photos/old-timber-framed-building-with-flowering-tree-and-garden-3wibaKJT_yE", "T"],
["photo-1760712491426-ef0e797b8c52", "https://unsplash.com/photos/silver-smartphone-and-laptop-on-wooden-desk-lzePW7ESwts", "Vista Wei"],
["photo-1781944617330-8ce71d6e03bd", "https://unsplash.com/photos/a-charming-parisian-bistro-with-red-awnings-and-outdoor-seating-3TL4vgQv_Uo", "Giel Bloks"],
["photo-1775206515647-fac4269271cc", "https://unsplash.com/photos/snowy-mountain-village-with-a-winding-road-at-dusk-tDYGxMYvZTE", "Sylwester Krawczyk"],
["photo-1793116226610-a7e456c23b55", "https://unsplash.com/photos/street-market-stall-with-fresh-produce-EXBVV6Ibb5Q", "Nico Knaack"],
["photo-1791727797174-d9941253fd50", "https://unsplash.com/photos/train-platform-at-night-with-lamp-tvqJRON_kaA", "Peter Mollner"],
["photo-1780571318711-b19bc3ee947d", "https://unsplash.com/photos/a-man-holding-an-old-film-camera-indoors-beTQmDzmpiU", "Grace Anne Bobadilla"],
["photo-1762427354358-b3e63aa7b308", "https://unsplash.com/photos/colorful-envelopes-piled-on-an-orange-surface-7Z4_ITHEUic", "Cht Gsml"],
["photo-1790847329765-901c5f0bdde9", "https://unsplash.com/photos/person-cycling-on-city-street-8i9ETArAeto", "Bruno BD"],
["photo-1775789230271-e12920edc036", "https://unsplash.com/photos/construction-cranes-against-a-city-skyline-at-sunset-IqnnfgX4JsM", "Seyjoon Park"],
["photo-1648080686879-8e70d422aee0", "https://unsplash.com/photos/a-large-billboard-on-the-side-of-a-building-TsUfpd2JsH8", "Filip Rankovic Grobgaard"],
["photo-1770172482849-262f6b180a94", "https://unsplash.com/photos/colorful-vinyl-record-spinning-on-a-player-QipLNDRwY2M", "Robert Penaloza"],
["photo-1785328508728-0864a32b3710", "https://unsplash.com/photos/a-street-newsstand-filled-with-various-magazines-and-newspapers-9yLJBBZTSlk", "Eugeniya Belova"],
["photo-1780370945959-84b0bf439d34", "https://unsplash.com/photos/creamy-dip-with-herbs-toasted-bread-and-a-drink-mfg48I_aRT4", "Chatathorn Wechkunanukool"],
["photo-1558877385-81a1c7e67d72", "https://unsplash.com/photos/wooden-train-toy-on-track-LXIH6QHz6ko", "Jerry Wang"],
["photo-1783257844125-eb6a29a91020", "https://unsplash.com/photos/womans-silhouette-observes-an-ornate-framed-painting-H8eJjCZUYCc", "Sung Jin Cho"],
["photo-1786093471879-73ff8b4ba54c", "https://unsplash.com/photos/cheerleaders-in-red-uniforms-performing-IVLc5GBKmZs", "blue sky"],
["photo-1794055265984-eb8563b7afd3", "https://unsplash.com/photos/red-crystal-high-heels-on-marble-2HQ2py0K-Yg", "kian zhang"],
["photo-1780452386786-a9cbf904ea55", "https://unsplash.com/photos/various-handbags-and-purses-displayed-on-shelves-in-a-store-PrycBqz18eM", "Puru Raj"],
["photo-1793066342146-4e40d29053aa", "https://unsplash.com/photos/baseball-caps-on-retail-display-rack-eYqlTbq380o", "Danny Greenberg"],
["photo-1696218092661-973ab1fed5b8", "https://unsplash.com/photos/a-bottle-of-perfume-sitting-on-top-of-a-table-3K7Na4Lru9k", "Sharvina Aathymoolam"],
["photo-1768560838887-f3cef74248cb", "https://unsplash.com/photos/person-holding-a-portable-gaming-console-playing-a-video-B_FGt1k2eaA", "Amanz"],
["photo-1793340626466-f2c5a1daacf5", "https://unsplash.com/photos/red-excavator-in-stone-quarry-p1DGSx27EEQ", "Danish Puri"],
["photo-1758380742009-163a0deee80e", "https://unsplash.com/photos/a-tall-glass-of-golden-beer-with-foam-imfa6ckaduo", "Robert | Visual Diary"],
["photo-1723095816936-fcda04ba0ece", "https://unsplash.com/photos/a-cell-phone-sitting-on-top-of-a-pile-of-money-6kUjoyv0kCc", "Jakub Żerdzicki"],
["photo-1769740333462-9a63bfa914bc", "https://unsplash.com/photos/business-meeting-with-people-around-a-conference-table-3tCLyPBSQ5k", "Beatriz Cattel"],
["photo-1782807338170-a79f653104c4", "https://unsplash.com/photos/boats-docked-at-a-shipyard-with-hills-in-the-background-s6Eosj2IWTs", "Qeis Ismail"],
["photo-1753911372198-50b1b254ad4d", "https://unsplash.com/photos/a-bright-empty-room-with-large-windows-RY4l1gk1688", "Louie A"],
["photo-1774554210899-e8b159b3dab0", "https://unsplash.com/photos/a-vintage-red-vespa-scooter-parked-on-cobblestone-q8-BoHJhWzI", "Magnus Jonasson"],
["photo-1775326823753-ff3910dc3894", "https://unsplash.com/photos/vintage-car-parked-on-a-parisian-street-DLbEkMr2ZHU", "T"],
["photo-1793020265707-c56498f3fbc3", "https://unsplash.com/photos/restaurant-interior-with-red-tiled-walls-QXnCALuNcHo", "Maximilian Bungart"],
["photo-1781127445209-f02336fa36a0", "https://unsplash.com/photos/professional-video-cameras-and-crew-working-on-a-studio-set-w9cXyqluI8g", "Cemrecan Yurtman"],
["photo-1698326349292-175fc56a4040", "https://unsplash.com/photos/a-yellow-car-parked-in-a-showroom-next-to-other-cars-ZqjQ7NuB_lI", "Roger Starnes Sr"],
["photo-1785103182025-593dbe18c37f", "https://unsplash.com/photos/vintage-apparel-shoes-and-accessories-displayed-outdoors-cfH9VseYwtY", "Danny Greenberg"],
["photo-1753715613434-9c7cb58876b9", "https://unsplash.com/photos/programmer-coding-at-a-desk-with-several-monitors-bWVBCDtTRJI", "Jakub Żerdzicki"],
["photo-1794091189552-d688fee83b1c", "https://unsplash.com/photos/apartment-buildings-in-hong-kong-KYLFXrUE7t4", "Sebastian Schuster"],
["photo-1764835822981-1a3ccf47c369", "https://unsplash.com/photos/worker-inspects-large-metal-pipes-in-factory-XZVHCe9B2wY", "xing bowen"],
["photo-1771749372272-afa3844a0c9f", "https://unsplash.com/photos/a-lone-wind-turbine-stands-in-the-ocean-at-sunset-KdSfprLMUk8", "Rogue Li"],
["photo-1719411823469-0dfb83cdb2ca", "https://unsplash.com/photos/an-orange-excavator-digging-through-a-pile-of-rocks-oU1PnaFgRko", "Team Kiesel"],
["photo-1789315606490-5e7d6336bb21", "https://unsplash.com/photos/container-ship-at-terminal-with-cranes-GeaNU1H5dyo", "Christian Lue"],
["photo-1769699158172-e926619683a3", "https://unsplash.com/photos/three-chickens-standing-in-a-grassy-outdoor-area--qs894Aasqg", "Erwin Bosman"],
["photo-1794253405347-84cead1d7cde", "https://unsplash.com/photos/hands-holding-harvested-golden-wheat-grains-2q8JayhGfCE", "Andrew Swarga"],
["photo-1767368946999-521673729d58", "https://unsplash.com/photos/people-walking-on-a-train-station-platform-nt1dcKwVtkI", "Elliot Voilmy"],
["photo-1742565772420-1453fa353e80", "https://unsplash.com/photos/a-garbage-truck-collecting-waste-on-a-city-street-SXctZK8M5dc", "Eduardo José"],
["photo-1789676965156-f880587af2c7", "https://unsplash.com/photos/solar-farm-in-rural-landscape-bheTycKOh9Q", "Bernd 📷 Dittrich"],
["photo-1696957024712-f478b2aa53a9", "https://unsplash.com/photos/two-glasses-of-lemonade-on-a-blue-plate-X7Nx327NtuA", "Imad 786"],
["photo-1762310790273-1f3540a3a0e7", "https://unsplash.com/photos/croissant-and-coffee-on-a-table-outdoors-WkBE8d4NEnw", "Ryo Tanaka"],
["photo-1755594492462-2907f15cb4b3", "https://unsplash.com/photos/two-crepes-with-ice-cream-chocolate-sauce-and-fruit-TyP6pGMRC3o", "Stötzer Balázs"],
["photo-1775546727602-db92d1c4e65a", "https://unsplash.com/photos/people-walk-through-a-busy-outdoor-market-with-stalls-ATrgbn7YPXU", "Stephan HK"],
["photo-1773274157508-ddbf6074aa14", "https://unsplash.com/photos/bright-orange-stage-lights-illuminate-a-concert-crowd-yy8KMTJwpaI", "joël Armand Amissa"],
["photo-1787645737018-7f5a6357e31e", "https://unsplash.com/photos/star-ferry-in-hong-kong-harbour-JhLOhHp3gk4", "Yihui Chan"],
["photo-1775920768522-ca9f6bac7aa4", "https://unsplash.com/photos/a-band-performs-on-a-stage-in-a-theater-CjOf2BC1Aw4", "Alex G"],
["photo-1776341846906-b7609c6f7f25", "https://unsplash.com/photos/baskets-of-loose-leaf-tea-for-sale-l1_gSE4lvTQ", "MChe Lee"],
["photo-1785438696814-fe632d67d94e", "https://unsplash.com/photos/tea-leaves-cups-and-teapot-on-a-round-wooden-tray-MFY28le6s94", "Lobacheva Ina"],
["photo-1771429631884-27781898f927", "https://unsplash.com/photos/green-and-yellow-auto-rickshaw-driving-on-a-street--HQ2psHYBuY", "Fabio Sasso"],
["photo-1638368888211-cecd27facf71", "https://unsplash.com/photos/a-man-walking-down-a-street-past-a-large-poster-GvrfWg4LeA0", "Mathias Reding"],
["photo-1421789857760-8aa3e7a1fbc6", "https://unsplash.com/photos/gray-metal-window-and-white-plane-outside-during-daytime-RduE7aSO2SA", "Matthew Smith"],
["photo-1709116468266-031ce068e468", "https://unsplash.com/photos/a-lush-green-hillside-covered-in-lots-of-trees-BD49irOLXuU", "Mosharraf Hossain"],
["photo-1635951585075-10f4bf6a1629", "https://unsplash.com/photos/a-row-of-yellow-taxi-cabs-parked-next-to-each-other-E73SqQpE0jY", "Nishu Nishant"],
["photo-1649252504109-686f70fa38af", "https://unsplash.com/photos/a-person-writing-on-a-piece-of-paper-with-a-pencil-mLF8eEf8FLs", "Giu Vicente"],
["photo-1771498326035-c148ca1511de", "https://unsplash.com/photos/bakery-display-case-filled-with-fresh-bread-and-pastries-NmECeQiuTuk", "Hazel J"],
["photo-1620177088258-c84147ee601f", "https://unsplash.com/photos/popcorn-in-striped-bags-cinema-z0cyJX3WTWI", "Meg Boulden"],
["photo-1774979300682-f92e5988d55b", "https://unsplash.com/photos/hand-holding-a-cup-of-bubble-tea-with-tapioca-pearls-34qtN52ZdK4", "Madeline Liu"],
["photo-1784146042602-7bef7460aba2", "https://unsplash.com/photos/hand-holding-three-black-and-white-photo-booth-strips-3L5XQoJ8xG4", "Crystal Wen"],
["photo-1742836531275-1819edd83c46", "https://unsplash.com/photos/a-card-reader-sits-on-a-book-2Hcn0aBViAY", "SumUp"],
["photo-1789257767578-35d2e22cf005", "https://unsplash.com/photos/mangoes-in-crate-at-market-NjFURBFXmZI", "leila goodman"],
["photo-1774650475084-bb7261a8df3c", "https://unsplash.com/photos/two-coffee-cups-on-a-table-outside-tbimviqVYBM", "Bonnie Hawkins"],
["photo-1794421584273-064f601b4793", "https://unsplash.com/photos/orchids-with-moss-in-greenhouse-xfBcmpJ9FBg", "Roberto Rentería"],
["photo-1768703321790-e09a80a46f2c", "https://unsplash.com/photos/a-bowl-of-delicious-laksa-soup-with-noodles-and-shrimp-2h-BQpdUmYo", "You Le"],
["photo-1763705859946-7e7e9e6d3a45", "https://unsplash.com/photos/musicians-playing-saxophone-and-drums-in-a-jazz-club-FtO_Zu21k1E", "Rochelle Lee"],
["photo-1613244666139-b6629daf6b96", "https://unsplash.com/photos/grilled-meat-on-charcoal-grill-gH9vt0v6EHY", "Sincerely Media"],
["photo-1677896263326-18a6681eb9dd", "https://unsplash.com/photos/a-hand-holding-an-ice-cream-cone-with-sprinkles-pYOLKX58rVc", "Karolina Bobek"],
["photo-1768225364323-51828f98cae9", "https://unsplash.com/photos/several-refreshing-drinks-arranged-on-a-wooden-table-MXxwBx2d5YQ", "Nguyễn Duy Hưng"],
["photo-1779635279556-ab3192c2becc", "https://unsplash.com/photos/a-man-holding-a-cricket-bat-on-a-field-baXB4Hacl1w", "Pranab Debnath"],
["photo-1769852635551-f6a97498e61e", "https://unsplash.com/photos/kayaks-and-paddleboards-stacked-on-a-sandy-beach-oizUnkQDg2M", "Michal Balog"],
["photo-1459992900655-b635a8a7a89c", "https://unsplash.com/photos/red-radio-flyer-trike-on-brown-dried-leaves-2sNnC0zDOBQ", "Rodolfo Mari"],
["photo-1643804407647-b911e26ecc73", "https://unsplash.com/photos/a-person-holding-a-carton-of-eggs-in-a-field-cK03AEQnp0w", "Katharina Bill"],
["photo-1632892685757-93f20683be00", "https://unsplash.com/photos/a-car-parked-in-a-parking-lot-b5D23pK95Ts", "Markus Spiske"],
["photo-1788295695113-acf9afa296dc", "https://unsplash.com/photos/clothing-rack-with-jackets-outdoors-IFiWrmP67UQ", "Artur Uber"],
["photo-1615824996195-f780bba7cfab", "https://unsplash.com/photos/tiger-on-brown-tree-log--iZV3CqT7LM", "Rishabh Pandoh"],
["photo-1772453609622-971b14fea73d", "https://unsplash.com/photos/golden-croissants-with-butter-and-jam-on-table-F4PQYppd4NQ", "Magdalena Raczka"],
["photo-1656936637945-571e3f0893f9", "https://unsplash.com/photos/a-hand-holding-a-lemon-over-a-glass-of-lemonade-hclUIrSWwFE", "Svitlana"],
["photo-1625489409904-324a5e9591e1", "https://unsplash.com/photos/baker-placing-fresh-bread-rolls-on-a-tray-RQdXS861Tyc", "Arsham Baseri"],
["photo-1760822601183-4a75e9389f59", "https://unsplash.com/photos/freshly-baked-bread-loaves-displayed-in-a-bakery-o3JsIJF8_2A", "T"],
["photo-1783476698500-1ccef22260a4", "https://unsplash.com/photos/colorful-kayaks-and-boats-on-sandy-lake-shore-qnXisOWu8Qc", "Darin Wicentowich"]];
const photoIndex={"L02-11": 0, "L02-12": 1, "L02-13": 2, "L03-14": 3, "L03-11": 3, "L03-19": 4, "L03-15": 4, "L03-12": 4, "L03-13": 3, "L03-17": 4, "L03-18": 4, "L03-16": 3, "L04-11": 5, "L04-12": 5, "L04-13": 5, "L05-16": 6, "L05-19": 7, "L05-13": 8, "L05-11": 6, "L05-12": 9, "L05-17": 6, "L05-20": 6, "L05-23": 6, "L05-15": 6, "L05-18": 7, "L05-21": 7, "L05-14": 7, "L05-22": 7, "L06-11": 10, "L06-12": 11, "L06-13": 12, "L06-16": 12, "L06-17": 12, "L06-14": 13, "L06-15": 12, "L07-11": 14, "L07-12": 15, "L07-13": 15, "L07-15": 16, "L07-14": 15, "L07-16": 4, "L07-17": 15, "L08-11": 17, "L08-20": 17, "L08-13": 16, "L08-14": 16, "L08-15": 1, "L08-16": 15, "L08-17": 17, "L08-19": 13, "L08-21": 18, "L08-12": 19, "L08-18": 6, "L08-22": 20, "L09-15": 21, "L09-18": 22, "L09-11": 22, "L09-16": 21, "L09-17": 23, "L09-19": 24, "L09-12": 24, "L09-13": 25, "L09-14": 21, "L09-20": 19, "L09-21": 22, "L09-22": 21, "L09-23": 26, "L10-11": 23, "L10-14": 27, "L10-12": 28, "L10-13": 22, "L10-15": 29, "L10-16": 30, "L10-17": 23, "L10-18": 6, "L11-12": 31, "L11-11": 25, "L11-16": 30, "L11-13": 31, "L11-14": 24, "L11-15": 31, "L11-17": 18, "L12-11": 6, "L12-12": 28, "L12-17": 29, "L12-14": 23, "L12-15": 29, "L12-13": 23, "L12-18": 26, "L12-16": 32, "L12-19": 25, "L12-20": 28, "L13-14": 33, "L13-11": 28, "L13-12": 33, "L13-13": 28, "L13-15": 33, "L14-12": 20, "L14-15": 22, "L14-11": 28, "L14-13": 34, "L14-16": 35, "L14-14": 36, "L15-13": 37, "L15-14": 37, "L15-11": 34, "L15-12": 37, "L15-15": 37, "L16-11": 38, "L16-12": 39, "L16-14": 39, "L16-16": 40, "L16-13": 41, "L16-15": 42, "L17-12": 43, "L17-14": 43, "L17-11": 43, "L17-13": 43, "L18-15": 44, "L18-11": 45, "L18-12": 46, "L18-13": 44, "L18-14": 47, "L18-16": 47, "L18-17": 46, "L18-18": 47, "L19-11": 47, "L19-12": 47, "L19-13": 46, "L19-14": 46, "L19-15": 47, "L20-12": 48, "L20-15": 46, "L20-11": 48, "L20-13": 49, "L20-14": 46, "L20-16": 49, "L20-17": 50, "L20-18": 44, "L21-11": 44, "L21-12": 47, "L22-13": 49, "L22-18": 51, "L22-11": 52, "L22-12": 48, "L22-14": 49, "L22-15": 51, "L22-16": 51, "L22-17": 53, "L23-11": 41, "L23-12": 54, "L23-13": 55, "L24-11": 56, "L24-12": 56, "L24-13": 56, "L24-14": 56, "L25-15": 57, "L25-11": 58, "L25-12": 59, "L25-13": 57, "L25-16": 55, "L25-17": 60, "L25-14": 61, "L25-18": 58, "L26-11": 62, "L26-12": 63, "L26-13": 55, "L26-17": 62, "L26-14": 58, "L26-20": 64, "L26-15": 61, "L26-16": 61, "L26-18": 65, "L26-19": 58, "L27-14": 65, "L27-15": 59, "L27-11": 66, "L27-12": 65, "L27-13": 61, "L27-16": 67, "N-FR-01": 68, "N-FR-02": 68, "N-FR-03": 69, "N-FR-04": 64, "N-FR-05": 67, "N-FR-06": 55, "N-AU-01": 69, "N-HK-01": 70, "N-HK-02": 71, "N-HK-03": 70, "N-HK-04": 72, "N-HK-05": 73, "N-HK-06": 72, "N-HK-07": 74, "N-HK-08": 57, "N-HK-09": 61, "N-IN-01": 75, "N-IN-02": 68, "N-IN-03": 76, "N-IN-04": 77, "N-IN-05": 78, "N-IN-06": 79, "N-IN-07": 80, "N-IN-08": 81, "N-PH-01": 82, "N-PH-02": 83, "N-PH-03": 84, "N-PH-04": 78, "N-PH-05": 85, "N-PH-06": 86, "N-PH-07": 87, "N-PH-08": 72, "N-SG-01": 88, "N-SG-02": 89, "N-SG-03": 90, "N-SG-04": 72, "N-SG-05": 86, "N-SG-06": 91, "N-SG-07": 89, "N-ZA-01": 92, "N-ZA-02": 93, "N-ZA-03": 94, "N-ZA-04": 95, "N-ZA-05": 96, "N-NZ-01": 97, "N-NZ-02": 98, "N-NZ-03": 91, "N-NZ-04": 96, "C-L07-15": 99, "C-L07-11": 100, "C-L17-12": 14, "C-L12-17": 29, "C-L15-13": 101, "C-L05-16": 78, "C-L03-15": 85, "C-N-FR-02": 102, "C-N-FR-05": 103, "C-N-PH-02": 83, "C-N-PH-01": 104, "C-N-IN-02": 78, "C-N-ZA-03": 93, "C-N-HK-06": 72, "C-N-AU-01": 93, "C-L02-11": 105, "C-N-NZ-03": 91, "C-N-NZ-04": 106};


const shapes={
 globe:"M12 2a10 10 0 1 1-.01 0M2 12h20M12 2C6 7 6 17 12 22 18 17 18 7 12 2Z",
 bulb:"M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9z M10 21h4 M12 17v-6 M9 9l3 2 3-2",
 letter:"M2 5h20v14H2ZM2 6l10 7L22 6",
 arrow:'M3 12h18m-7-7 7 7-7 7', shuffle:'M3 6h2c5 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3m4-6c2-2 3-3 5-3h2m-3-3 3 3-3 3',
 solo:'M12 3a4 4 0 1 1-.01 0 M5 21v-2a7 5 0 0 1 14 0v2z',
 book:'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1z M12 6v14',
 volume:'M3 9h4l5-4v14l-5-4H3z M15.5 9q3 3 0 6 M18 5.5q6.5 6.5 0 13',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 9l5 6m0-6-5 6',
 add:'M12 4v16 M4 12h16',people:'M2 20v-2a6 4 0 0 1 12 0v2 M8 4a3.5 3.5 0 1 1-.01 0 M16 5a3 3 0 0 1 0 6 M17 14q5 0 5 5',
 x:'M6 6l12 12M6 18L18 6',copy:'M9 8h11v13H9z M5 16H3V3h12v2',
 exit:'M11 3H4v18h7 M10 12h11 M17 8l4 4-4 4',time:'M12 3a9 9 0 1 1-.01 0 M12 7v5l4 2',
 edit:'M4 16L16 4l4 4L8 20H4z M14 6l4 4', search:'M10 3a7 7 0 1 1-.01 0 M15 15l6 6',
 check:'M4 12l5 5L20 6',link:'M10 7l2-2a5 5 0 0 1 7 7l-3 3 M14 17l-2 2a5 5 0 0 1-7-7l3-3 M9 15l6-6',
 gavel:'M5 8l7-6 7 7-7 6z M3 10l7 7 M14 1l7 7 M16 12l6 6-2 2-6-6 M2 21h11',
 chat:'M3 4h18v13H9l-6 4z M7 9h10 M7 13h6',history:'M4 10a8 8 0 1 1 1 7 M4 5v5h5 M12 8v5l3 1',
 crown:'M2 6l5 4 5-7 5 7 5-4-3 11H5z M6 21h12',
 down:'M6 9l6 6 6-6',flag:'M5 21V3 Q9 1 13 4T21 4v10q-4 2-8 0T5 14',
};
function icon(n){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(n==='add'?2:1.8)+'" aria-hidden="true"><path d="'+shapes[n]+'"/></svg>'}
function logotype(){
 return '<span class="logo">Loophole.</span>';
}
const sparkle='<path d="M10 0Q10 10 20 10Q10 10 10 20Q10 10 0 10Q10 10 10 0Z"/>';
function stars(){
 return '<span class="stars" aria-hidden="true">'+Array.from({length:5},()=>'<svg viewBox="0 0 20 20">'+sparkle+'</svg>').join('')+'</span>';
}
function board(step,wide=false,unfold=false,portraitView=false){
 const title=step+' of five steps completed';
 if(!wide)return '<div role="img" aria-label="'+title+'" class="track">'+Array.from({length:6},(_,n)=>
    '<span class="'+(n===step?'current':n<step?'taken':'')+'">'+(n===0?'Start':n)+'</span>').join('')+'</div>';
 // Sample the edges along the normal, keeping the width even through each bend.
 const orient=(x,y)=> (portraitView?[206-y,x]:[x,y]).map(n=>Number(n.toFixed(1)));
 const point=(t,offset=0)=>{
   const a=t*Math.PI/3, slope=-46*Math.PI/300*Math.cos(a), d=offset/Math.sqrt(1+slope*slope);
   return orient(45+t*100-slope*d,102-46*Math.sin(a)+d);
 };
 const colours=['pink','mint','gold','blue','paper','mint'];
 const path=colours.map((c,i)=>{
   const edge=n=>Array.from({length:21},(_,k)=>point(i+k/20,n));
   const d=edge(-41).concat(edge(41).reverse()).join('L');
   const ink=c==='blue'?'paper':'ink',angle=portraitView?0:-23*Math.cos((i+.5)*Math.PI/3);
   const fold=unfold?' class="fold" style="transform-origin:'+point(i).join('px ')+'px;--delay:'+(50+i*95)+'ms;--tilt:'+(i%2?1:-1)+'"':'';
   return '<g'+fold+'><path d="M'+d+'Z" fill="var(--'+c+')" stroke="var(--ink)" stroke-width="2"/>'+
     (!unfold&&i===step?'':'<text transform="translate('+point(i+.5)+') rotate('+angle+')" fill="var(--'+ink+')" text-anchor="middle" y="'+(i?14:7)+'" class="'+(i?'num':'origin')+'">'+(i||'Start')+'</text>')+'</g>';
 }).join('');
 const pos=point(step+.5),prev=point(step-.5),mid=point(step);
 // Follow the same route in either orientation. Lift off the paper, then settle into the square.
 mid[portraitView?0:1]-=32;
 const variables=(p,name)=>'--x'+name+':'+p[0]+'px;--y'+name+':'+p[1]+'px;';
 const token=unfold?'<g class="piece" style="'+variables(prev,'a')+variables(mid,'m')+variables(pos,'b')+'">':'<g transform="translate('+pos+')">';
 const shine=[[52,30,'blue'],[165,166,'mint'],[490,60,'pink'],[590,48,'gold']].map(([x,y,c])=>
   '<g fill="var(--'+c+')" transform="translate('+orient(x,y)+')"><g class="glint" transform="translate(-10 -10)">'+sparkle+'</g></g>').join('');
 const accent=unfold?'<g transform="translate('+pos+')"><g class="landing" stroke="var(--ink)" stroke-width="2.8" stroke-linecap="round">'+Array.from({length:8},(_,i)=>'<path transform="rotate('+(22.5+45*i)+')" d="M0 -37v-10"/>').join('')+'</g></g>':'';
 const pieceMark='<text x="0" y="8" text-anchor="middle" fill="var(--ink)" font-size="23" font-weight="800">'+step+'</text>';
 return '<svg class="ribbon'+(portraitView?' vertical':'')+'" viewBox="0 0 '+(portraitView?'206 690':'690 206')+'" role="img" aria-label="'+title+'">'+path+shine+accent+token+
   '<rect x="-21" y="-21" width="42" height="42" rx="6" transform="rotate(45)" fill="var(--gold)" stroke="var(--paper)" stroke-width="7"/><rect x="-21" y="-21" width="42" height="42" rx="6" transform="rotate(45)" fill="var(--gold)" stroke="var(--ink)" stroke-width="2"/>'+pieceMark+'</g></svg>';
}

// Both lanes share the same bends. Transpose the geometry on phones so the
// Company remains first (left on phones, top on wider screens) and type stays upright.
function raceBoard(score,winner,portrait=false){
 const orient=(x,y)=>(portrait?[y,x]:[x,y]).map(n=>+n.toFixed(1));
 const vars=(name,[x,y])=>'--x'+name+':'+x+'px;--y'+name+':'+y+'px;';
 const lane=(side,index)=>{
   const label=index?(typeof teams==='undefined'?'Customer':teams.B):'Company';
   const step=Math.max(0,Math.min(5,Math.trunc(score[side])||0));
   const moves=side===winner&&step>0;
   const start=moves?step-1:step;
   // Offset each edge along the normal so every panel is the same thickness.
   const point=(t,offset=0)=>{
     const a=t*Math.PI/3,slope=-34*Math.PI/300*Math.cos(a);
     const d=offset/Math.hypot(1,slope);
     return orient(56+100*t-d*slope,96+146*index-34*Math.sin(a)+d);
   };
   const tiles=Array.from({length:6},(_,n)=>{
     const edge=offset=>Array.from({length:13},(_,i)=>point(n+i/12,offset));
     const panel=edge(-40).concat(edge(40).reverse()).join('L');
     const fold='transform-origin:'+point(n).join('px ')+'px;--delay:'+(50+n*90)+'ms;--tilt:'+(n%2?1:-1);
     const filled=n<step,paint=filled?'var(--lane)':'var(--side)';
     const numeral='<text class="'+(n?'num':'origin')+'" transform="translate('+point(n+.5)+')" y="'+(n?14:7)+'" fill="'+(filled?'var(--paper)':'var(--ink)')+'">'+(n||'Start')+'</text>';
     // Reveal the tile as its counter lifts, so Start never peeks out under it.
     const face=n!==start?numeral:moves?'<g class="vacated">'+numeral+'</g>':'';
     return '<g class="fold" style="'+fold+'"><path d="M'+panel+'Z" fill="'+paint+'" stroke="var(--ink)" stroke-width="2"/>'+face+'</g>';
   }).join('');
   const pos=point(step+.5),prev=point(start+.5),mid=point(step);
   mid[portrait?0:1]-=24;
   const token=moves?'<g class="piece" style="'+vars('a',prev)+vars('m',mid)+vars('b',pos)+'">':
     '<g transform="translate('+pos+')"><g class="resting-piece">';
   const marker='<rect transform="rotate(45)" x="-23" y="-23" width="46" height="46" rx="7" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>'+
     (moves?'<text class="counter before-jump" y="9" fill="var(--lane)">'+start+'</text>':'')+
     '<text class="counter'+(moves?' after-jump':'')+'" y="9" fill="var(--lane)">'+step+'</text></g>'+(moves?'':'</g>');
   const rays=moves?'<g transform="translate('+pos+')"><g class="landing" stroke="var(--lane)" stroke-width="3" stroke-linecap="round">'+
     Array.from({length:8},(_,i)=>'<path transform="rotate('+(22.5+45*i)+')" d="M0 -35v-9"/>').join('')+'</g></g>':'';
   return '<g class="race-lane side-'+side+'" role="img" aria-label="'+label+' · '+step+' of 5">'+tiles+rays+token+marker+'</g>';
 };
 return '<svg class="race-board'+(portrait?' vertical':'')+'" viewBox="0 0 '+(portrait?'338 712':'712 338')+'" text-anchor="middle">'+
   lane('A',0)+lane('B',1)+'</svg>';
}

// Photos are served at display size. The same grain and tone treatment applies to every case.
const photoFocus={'C-N-FR-02':88,'C-N-PH-01':89,'C-L07-15':25,'C-L05-16':64,'C-N-FR-05':54};
function briefArt(t,large=false,index=0){
 const shot=shots[photoIndex[t.id]];
 if(!shot)return '';
 const [path,,person]=shot,credit='Photo by '+person+' on Unsplash';
 const url='https://images.unsplash.com/'+path+'?auto=format&amp;fit=crop&amp;w='+(large?'780':'400')+'&amp;q=82';
 const focus=photoFocus[t.id]||50;
 const loading=large&&index>2?' loading="lazy"':index===0?' fetchpriority="high"':'';
 return '<figure class="brief-art'+(large?' cover-photo':'')+'" aria-label="'+esc(credit)+'">'+
   '<img src="'+url+'" style="object-position:50% '+focus+'%" alt="" draggable="false" decoding="async"'+loading+' referrerpolicy="no-referrer"></figure>';
}


// A schematic location picker. The coastlines trace land, not political borders.
function worldMap(selected) {
  const locations = [
    // Code, accessible name, longitude, latitude, label centre
    ['US','United States',-99,39,128,141],
    ['CA','Canada',-106,55,199,47],
    ['UK','United Kingdom',-3,54,309,51],
    ['EU','European Union',12,51,423,56],
    ['FR','France',2,46,315,134],
    ['ZA','South Africa',25,-29,460,301],
    ['IN','India',78,22,468,174],
    ['SG','Singapore',104,1,526,237],
    ['HK','Hong Kong',114,22,573,109],
    ['PH','Philippines',122,13,638,165],
    ['AU','Australia',135,-25,587,301],
    ['NZ','New Zealand',173,-42,673,266]
  ];
  const px = lon => Math.round(360 + lon*1.9);
  const py = lat => Math.round(212 - lat*2.42);
  const ocean='#EAF4F6',land='#A8D8C1',ink='#192D45',blue='#3159B7',paper='#FFFEF9',gold='#FFD875';
  if(!worldMap.coast) {
    const shapes = [
      // Northern mainland, Arctic islands, Greenland
      '-168 66 -162 70 -152 71 -141 69 -130 70 -123 69 -115 67 -108 68 -102 65 -97 70 -89 67 -86 62 -94 60 -94 56 -82 52 -80 55 -78 62 -72 62 -70 59 -65 60 -59 54 -55 52 -65 49 -69 47 -62 47 -60 45 -66 44 -71 42 -75 39 -76 35 -80 32 -80 25 -83 26 -84 30 -89 29 -95 29 -97 25 -96 20 -92 18 -90 21 -87 21 -88 17 -83 15 -83 10 -79 9 -77 9 -77 7 -83 8 -88 13 -94 15 -99 16 -105 20 -108 24 -113 30 -115 31 -110 23 -113 24 -118 32 -123 38 -125 47 -123 49 -130 53 -134 58 -141 60 -149 60 -156 57 -163 55 -165 56 -158 60 -166 61 -165 64 -159 65',
      '-130 51 -124 48 -125 51 -129 53','-125 73 -118 76 -113 73 -119 71', '-116 70 -110 73 -103 73 -103 71 -108 69',
      '-99 73 -96 75 -90 74 -94 72','-96 77 -86 78 -80 76 -92 75','-92 79 -80 82 -63 80 -66 76 -79 74',
      '-88 72 -79 73 -67 70 -62 66 -66 63 -73 66 -79 70 -84 69','-58 51 -54 49 -53 47 -58 47',
      '-72 78 -58 81 -35 81 -22 79 -17 76 -22 72 -22 69 -36 65 -42 60 -48 61 -54 68 -54 73 -65 76',
      '-25 65 -21 67 -14 66 -13 64 -21 63',
      // Caribbean and South America
      '-85 23 -79 23 -74 20 -78 20','-74 20 -69 20 -68 18 -74 18', '-67 19 -65 19 -65 18 -67 18', '-79 18 -76 18 -77 17', '-79 26 -77 27 -78 25',
      '-80 8 -75 12 -71 11 -68 12 -61 10 -57 6 -51 4 -49 0 -42 -3 -35 -6 -35 -11 -39 -16 -41 -22 -46 -25 -49 -28 -53 -33 -58 -35 -58 -38 -63 -40 -65 -46 -69 -51 -65 -55 -72 -54 -76 -49 -74 -39 -72 -30 -71 -22 -73 -17 -77 -13 -81 -6 -80 -1 -78 4',
      // Eurasia
      '-9 36 -9 43 -2 43 -5 48 0 49 5 52 8 55 11 54 15 55 21 54 25 59 30 60 23 60 20 65 18 62 17 58 13 56 11 59 6 58 5 62 12 66 20 70 29 71 39 68 40 66 33 66 39 64 44 66 55 68 64 69 67 72 70 73 73 68 78 73 86 73 101 77 112 75 113 72 124 73 130 71 141 73 150 70 163 69 175 69 180 66 172 64 177 62 163 61 159 56 157 51 155 56 158 61 150 60 141 59 136 55 140 51 139 47 133 43 129 42 129 37 126 34 125 39 120 40 122 37 119 36 122 31 120 26 115 22 109 21 106 20 109 15 107 11 105 9 103 12 100 13 100 7 104 2 102 1 99 6 98 12 96 16 94 16 91 22 87 21 85 18 81 15 80 10 77 8 73 15 71 20 68 22 66 25 60 25 56 27 54 26 51 27 49 30 50 25 55 24 57 26 60 22 57 17 52 15 44 12 42 16 39 22 35 29 34 32 36 36 32 36 27 37 26 40 30 41 34 42 39 41 41 43 36 46 32 46 30 45 28 42 24 39 23 36 20 38 19 41 15 44 13 45 15 42 18 40 16 38 12 42 8 44 3 43 1 40 -2 37',
      '-6 50 -4 51 -5 52 -3 53 -3 54 -5 55 -6 57 -5 59 -3 58 -2 57 -3 56 -1 54 1 53 2 52 1 51', '-10 51 -10 53 -9 54 -8 55 -6 55 -6 52',
      '9 54 9 58 11 58 12 54', '13 37 15 38 15 36','8 39 8 43 10 43 10 39',
      '53 72 57 76 65 77 58 74 56 71', '139 44 143 44 146 43 141 41',
      '141 41 142 38 139 35 135 34 130 31 130 34 137 36', '142 54 144 53 143 47 141 46',
      '120 25 122 25 121 22 120 22','80 10 82 7 80 5 79 8',
      // Africa
      '-17 15 -16 22 -12 27 -10 31 -6 35 0 36 10 37 11 34 16 32 20 33 26 31 32 31 35 29 38 22 42 14 44 11 51 12 50 7 44 1 41 -2 40 -11 39 -16 35 -19 35 -25 32 -29 27 -34 19 -35 16 -30 14 -23 11 -16 13 -10 12 -5 9 0 9 4 6 4 3 6 -4 5 -9 5 -14 10',
      '44 -15 49 -12 50 -16 47 -25 44 -25 43 -20',
      // Maritime Asia and Oceania
      '95 6 101 3 106 -4 104 -6 99 -1','105 -6 113 -7 115 -9 107 -8',
      '108 2 115 7 118 6 119 2 116 -4 111 -3','119 1 125 2 122 0 124 -4 120 -5',
      '120 19 123 17 122 13 120 14','123 13 126 12 126 10 123 10','121 8 126 9 126 6 123 5',
      '131 -2 137 -3 141 -2 147 -5 152 -10 147 -10 143 -7 137 -8 134 -5',
      '113 -22 119 -19 123 -17 127 -14 131 -11 137 -12 140 -17 142 -10 146 -17 150 -22 153 -28 150 -35 147 -39 141 -38 136 -35 132 -32 126 -32 119 -35 115 -34 114 -29',
      '144 -41 149 -41 147 -44 145 -44','166 -46 171 -42 174 -40 173 -44 169 -47','173 -35 176 -38 179 -38 176 -41 174 -40'
    ];
    const lakes = [
      '-92 47 -88 49 -84 47 -87 46', '-87 46 -85 45 -86 41 -87 42',
      '-84 46 -82 46 -81 44 -82 43', '-83 42 -79 43 -81 42',
      '47 46 51 47 52 45 50 41 54 39 53 37 49 38 49 41 47 43',
      '30 0 34 0 34 -2 32 -3 31 -2', '33 -9 35 -11 35 -14 34 -13',
      '104 52 109 56 110 54 107 52'
    ];
    // Round only the corners of the traced coast to preserve narrow straits.
    function outline(coords) {
      const values=coords.split(' ').map(Number), pts=[];
      for(let i=0;i<values.length;i+=2)pts.push([px(values[i]),py(values[i+1])]);
      const adjacent=([x,y],[u,v])=>{
        const fraction=Math.min(.36,3.5/(Math.hypot(u-x,v-y)||1));
        return [x+(u-x)*fraction,y+(v-y)*fraction].map(a=>+a.toFixed(1)).join(' ');
      };
      return pts.map((p,i)=> (i?'L':'M')+adjacent(p,pts.at(i-1))+
        'Q'+p.join(' ')+' '+adjacent(p,pts[(i+1)%pts.length])).join('')+'Z';
    }
    // Small maritime islands on the same projection.
    for(const island of [
      '-177 52 -174 53 -173 52 -176 51', '-172 53 -168 54 -168 53 -170 52',
      '-158 22 -157 22 -157 21 -158 21','-156 20 -155 20 -155 19 -156 19',
      '-8 61 -6 62 -6 61 -7 60', '-31 39 -28 39 -28 38 -30 38', '-24 16 -22 16 -23 14', '-60 -51 -57 -51 -58 -52 -60 -52', '11 79 15 80 21 79 18 76 14 77', '55 -20 56 -21 55 -21', '57 -20 58 -20 57 -21', '73 4 74 3 73 2','-19 29 -16 29 -15 28 -17 28',
      '10 37 12 38 12 37 11 36','24 36 26 36 26 35 24 35','32 35 35 36 34 35 32 34',
      '108 19 111 20 110 18 109 18', '124 -9 127 -8 126 -10 123 -10',
      '166 -21 168 -22 166 -22 164 -20', '177 -18 179 -17 178 -19 177 -19'
    ])shapes.push(island);
    let texture='';
    for(let row=0;row<6;row++)for(let col=0;col<8-row;col++){
      texture+='<circle cx="'+(10+11*col)+'" cy="'+(349-11*row)+'" r="1.35"/>';
    }
    const star=(x,y,r,fill)=>'<path transform="translate('+x+' '+y+') scale('+r/10+')" fill="'+fill+'" d="M0-10Q1-1 10 0Q1 1 0 10Q-1 1-10 0Q-1-1 0-10Z"/>';
    worldMap.coast='<rect width="720" height="360" fill="'+ocean+'"/>'+
      '<g fill="'+blue+'" opacity=".16">'+texture+'<g transform="rotate(180 360 180)">'+texture+'</g></g>'+
      '<path d="'+shapes.map(outline).join('')+'" fill="'+land+'" stroke="'+land+'" stroke-width="1.2" stroke-linejoin="round"/>'+
      '<path d="'+lakes.map(outline).join('')+'" fill="'+ocean+'" stroke="'+ocean+'" stroke-width=".9"/>'+
      star(76,223,8,gold)+star(94,232,4,blue)+star(289,269,6,blue)+
      star(303,258,3,gold)+star(484,60,6,paper)+star(618,66,5,paper);
  }
  const lines=[],pins=[];
  for(const [id,name,lon,lat,x,y] of locations){
    const on=selected===id,a=px(lon),b=py(lat);
    lines.push('<path stroke="'+blue+'" stroke-linecap="round" stroke-width="1.55" d="M'+a+' '+b+'L'+x+' '+y+'"/>'+
      '<circle cx="'+a+'" cy="'+b+'" r="3.15" fill="'+(on?blue:'#FFFFFF')+'" stroke="'+blue+'" stroke-width="1.7"/>');
    pins.push('<g transform="translate('+x+' '+y+')" role="button" tabindex="0" aria-label="'+name+'" aria-pressed="'+on+'" data-act="pin" data-id="'+id+'" style="cursor:pointer;touch-action:manipulation">'+
      '<title>'+name+'</title><circle r="34" fill="transparent"/>'+
      '<g class="pin-face"><path class="pin-disc" d="M-20 0a20 20 0 1 1 40 0a20 20 0 1 1-40 0Z" fill="'+(on?blue:'#FFFFFF')+'" stroke="'+blue+'" stroke-width="2"/>'+
      '<text y="6" text-anchor="middle" font-size="17.5" font-weight="800" letter-spacing="-.4" fill="'+(on?'#FFFFFF':ink)+'" pointer-events="none">'+id+'</text></g></g>');
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 360" width="100%" role="group" aria-label="Choose a jurisdiction" font-family="Nunito Sans, sans-serif">'+
    worldMap.coast+'<g pointer-events="none">'+lines.join('')+'</g>'+pins.join('')+'</svg>';
}


// A consistent 3:2 frame. Symbols keep their proportions at small display sizes.
function countryFlag(zone) {
  const white = '#fff', navy = '#012169', red = '#c8102e', gold = '#fc0';
  const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
  const rect = (fill, x=0, y=0, w=90, h=60) =>
    '<rect fill="'+fill+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
  const path = (fill, d) => '<path fill="'+fill+'" d="'+d+'"/>';
  const disc = (fill,x,y,r) => '<circle fill="'+fill+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
  const rotate = (a,x,y,body) => '<g transform="rotate('+a+' '+x+' '+y+')">'+body+'</g>';
  const star = (x,y,r,color=white,points=5) => path(color,repeat(2*points,i => {
    const a = i*Math.PI/points, t = i%2 ? r*(points===7 ? 4/9 : .382) : r;
    return (i?'L':'M')+ +(x+t*Math.sin(a)).toFixed(2)+' '+ +(y-t*Math.cos(a)).toFixed(2);
  })+'Z');
  const union = () => rect(navy)+
    path(white,'M0 0H10.82L90 52.79V60H79.18L0 7.21ZM90 0H79.18L0 52.79V60H10.82L90 7.21Z')+
    path(red,'M0 0L45 30V34.81L0 4.81ZM90 60L45 30V25.19L90 55.19ZM90 0L45 30V25.19L82.79 0ZM0 60L45 30V34.81L7.21 60Z')+
    rect(white,35,0,20,60)+rect(white,0,20,90,20)+rect(red,39,0,12,60)+rect(red,0,24,90,12);
  let flag;
  switch(zone) {
    case 'UK': flag=union(); break;
    case 'US':
      flag=rect(white)+repeat(7,i=>rect('#b31942',0,i*120/13,90,60/13))+
        rect('#0a3161',0,0,39,420/13)+repeat(9,i=>repeat(6-i%2,j=>
          star(3.25*(1+i%2+2*j),42*(i+1)/13,1.73)));
      break;
    case 'CA':
      flag=rect('#d80621')+rect(white,20,0,50,60)+
        path('#d80621','M45 6L49 15L54 12L52 25L58 19L59 23L67 21L65 29L68 30L56 40L58 45L46 43L46.5 54H43.5L44 43L32 45L34 40L22 30L25 29L23 21L31 23L32 19L38 25L36 12L41 15Z');
      break;
    case 'EU':
      flag=rect('#039')+repeat(12,i=>star(45+20*Math.sin(i*Math.PI/6),30-20*Math.cos(i*Math.PI/6),3.8,gold));
      break;
    case 'FR':
      flag=rect(white)+rect('#002654',0,0,30,60)+rect('#ed2939',60,0,30,60);
      break;
    case 'ZA':
      flag=rect(white)+path('#e03c31','M18.03 0H90V20H48.03Z')+path('#001489','M18.03 60H90V40H48.03Z')+
        path('#007749','M0 0H10.82L46.82 24H90V36H46.82L10.82 60H0Z')+
        path('#ffb81c','M0 7.21L34.18 30L0 52.79Z')+path('#000','M0 12.02L26.97 30L0 47.98Z');
      break;
    case 'IN':
      flag=rect(white)+rect('#ff9933',0,0,90,20)+rect('#138808',0,40,90,20)+
        disc('#000080',45,30,9.2)+disc(white,45,30,8)+disc('#000080',45,30,1.7)+
        repeat(24,i=>rotate(i*15,45,30,path('#000080','M44.75 30L44.5 26L45 21L45.5 26L45.25 30Z')));
      break;
    case 'SG':
      flag=rect(white)+rect('#ef3340',0,0,90,30)+disc(white,19,15,11.6)+disc('#ef3340',24,15,10.6)+
        repeat(5,i=>star(25+6.5*Math.sin(i*2*Math.PI/5),15-6.5*Math.cos(i*2*Math.PI/5),2.75));
      break;
    case 'HK':
      flag=rect('#de2910')+repeat(5,i=>rotate(i*72,45,30,
        path(white,'M45 30C33 23 37 9 50 10C46 12 52 19 46 22Q41 24 45 30Z')+
        path('#de2910','M45 30Q38 24 43 19Q39.5 24 45 30Z')+star(43.7,16.4,2.7,'#de2910')));
      break;
    case 'PH':
      flag=rect('#0038a8')+rect('#ce1126',0,30,90,30)+path(white,'M0 0L39 30L0 60Z')+
        disc('#fcd116',13,30,5.7)+repeat(8,i=>rotate(45*i,13,30,
          path('#fcd116','M12 25L11 20L13 18L15 20L14 25Z')))+
        star(5,10,3.5,'#fcd116')+star(5,50,3.5,'#fcd116')+star(30,30,3.5,'#fcd116');
      break;
    case 'AU': case 'NZ':
      flag=rect(navy)+'<g transform="scale(.5)">'+union()+'</g>';
      if(zone==='AU') {
        flag+=star(22.5,45,9,white,7)+star(67.5,10,4.6,white,7)+star(56.25,26.25,4.6,white,7)+
          star(77.5,21,4.6,white,7)+star(67.5,50,4.6,white,7)+star(72,33.75,2.8);
      } else {
        for(const [x,y,r] of [[67.5,12,5.5],[55.5,26,5.5],[79,21,4.9],[67.5,48,6.2]]) {
          flag+=star(x,y,r)+star(x,y,r*.7,red);
        }
      }
      break;
    default: return '';
  }
  return '<svg class="country-flag" aria-hidden="true" viewBox="0 0 90 60" width="24" height="16" stroke="none">'+flag+'</svg>';
}
