// Katalog jenis flora & fauna yang dapat dipilih pengunjung.
// Klasifikasi mengikuti GBIF Backbone Taxonomy (tingkat Kingdom → Genus).
// Untuk menambah jenis baru cukup tambahkan satu baris di FAUNA atau FLORA.

export type Kingdom = 'Animalia' | 'Plantae'

export interface Taxonomy {
  kingdom: Kingdom
  phylum: string
  class: string
  order: string
  family: string
  genus: string
}

export interface Species {
  id: string
  commonName: string
  scientificName: string
  /** Kelompok tampilan pada dropdown, mis. "Mamalia", "Burung", "Anggrek". */
  group: string
  taxonomy: Taxonomy
}

type Row = [id: string, common: string, scientific: string, group: string, phylum: string, cls: string, order: string, family: string, genus: string]

const FAUNA: Row[] = [
  // Mamalia
  ['orangutan-kalimantan', 'Orangutan Kalimantan', 'Pongo pygmaeus', 'Mamalia', 'Chordata', 'Mammalia', 'Primates', 'Hominidae', 'Pongo'],
  ['orangutan-sumatera', 'Orangutan Sumatera', 'Pongo abelii', 'Mamalia', 'Chordata', 'Mammalia', 'Primates', 'Hominidae', 'Pongo'],
  ['owa-jawa', 'Owa Jawa', 'Hylobates moloch', 'Mamalia', 'Chordata', 'Mammalia', 'Primates', 'Hylobatidae', 'Hylobates'],
  ['bekantan', 'Bekantan', 'Nasalis larvatus', 'Mamalia', 'Chordata', 'Mammalia', 'Primates', 'Cercopithecidae', 'Nasalis'],
  ['lutung-jawa', 'Lutung Jawa', 'Trachypithecus auratus', 'Mamalia', 'Chordata', 'Mammalia', 'Primates', 'Cercopithecidae', 'Trachypithecus'],
  ['monyet-ekor-panjang', 'Monyet Ekor Panjang', 'Macaca fascicularis', 'Mamalia', 'Chordata', 'Mammalia', 'Primates', 'Cercopithecidae', 'Macaca'],
  ['tarsius', 'Tarsius Sulawesi (Tangkasi)', 'Tarsius tarsier', 'Mamalia', 'Chordata', 'Mammalia', 'Primates', 'Tarsiidae', 'Tarsius'],
  ['harimau-sumatera', 'Harimau Sumatera', 'Panthera tigris sumatrae', 'Mamalia', 'Chordata', 'Mammalia', 'Carnivora', 'Felidae', 'Panthera'],
  ['gajah-sumatera', 'Gajah Sumatera', 'Elephas maximus sumatranus', 'Mamalia', 'Chordata', 'Mammalia', 'Proboscidea', 'Elephantidae', 'Elephas'],
  ['badak-jawa', 'Badak Jawa', 'Rhinoceros sondaicus', 'Mamalia', 'Chordata', 'Mammalia', 'Perissodactyla', 'Rhinocerotidae', 'Rhinoceros'],
  ['anoa-dataran-rendah', 'Anoa Dataran Rendah', 'Bubalus depressicornis', 'Mamalia', 'Chordata', 'Mammalia', 'Artiodactyla', 'Bovidae', 'Bubalus'],
  ['babirusa', 'Babirusa Sulawesi', 'Babyrousa celebensis', 'Mamalia', 'Chordata', 'Mammalia', 'Artiodactyla', 'Suidae', 'Babyrousa'],
  ['rusa-timor', 'Rusa Timor', 'Rusa timorensis', 'Mamalia', 'Chordata', 'Mammalia', 'Artiodactyla', 'Cervidae', 'Rusa'],
  ['kalong-besar', 'Kalong Besar', 'Pteropus vampyrus', 'Mamalia', 'Chordata', 'Mammalia', 'Chiroptera', 'Pteropodidae', 'Pteropus'],

  // Burung
  ['elang-jawa', 'Elang Jawa', 'Nisaetus bartelsi', 'Burung', 'Chordata', 'Aves', 'Accipitriformes', 'Accipitridae', 'Nisaetus'],
  ['jalak-bali', 'Jalak Bali', 'Leucopsar rothschildi', 'Burung', 'Chordata', 'Aves', 'Passeriformes', 'Sturnidae', 'Leucopsar'],
  ['cendrawasih-kuning-besar', 'Cendrawasih Kuning Besar', 'Paradisaea apoda', 'Burung', 'Chordata', 'Aves', 'Passeriformes', 'Paradisaeidae', 'Paradisaea'],
  ['rangkong-badak', 'Rangkong Badak', 'Buceros rhinoceros', 'Burung', 'Chordata', 'Aves', 'Bucerotiformes', 'Bucerotidae', 'Buceros'],
  ['merak-hijau', 'Merak Hijau', 'Pavo muticus', 'Burung', 'Chordata', 'Aves', 'Galliformes', 'Phasianidae', 'Pavo'],
  ['maleo', 'Maleo Senkawor', 'Macrocephalon maleo', 'Burung', 'Chordata', 'Aves', 'Galliformes', 'Megapodiidae', 'Macrocephalon'],
  ['kakatua-jambul-kuning', 'Kakatua Jambul Kuning', 'Cacatua sulphurea', 'Burung', 'Chordata', 'Aves', 'Psittaciformes', 'Cacatuidae', 'Cacatua'],
  ['kuntul-kecil', 'Kuntul Kecil', 'Egretta garzetta', 'Burung', 'Chordata', 'Aves', 'Pelecaniformes', 'Ardeidae', 'Egretta'],

  // Reptil & Amfibi
  ['komodo', 'Komodo', 'Varanus komodoensis', 'Reptil', 'Chordata', 'Reptilia', 'Squamata', 'Varanidae', 'Varanus'],
  ['biawak-air', 'Biawak Air', 'Varanus salvator', 'Reptil', 'Chordata', 'Reptilia', 'Squamata', 'Varanidae', 'Varanus'],
  ['sanca-kembang', 'Ular Sanca Kembang', 'Malayopython reticulatus', 'Reptil', 'Chordata', 'Reptilia', 'Squamata', 'Pythonidae', 'Malayopython'],
  ['penyu-hijau', 'Penyu Hijau', 'Chelonia mydas', 'Reptil', 'Chordata', 'Reptilia', 'Testudines', 'Cheloniidae', 'Chelonia'],
  ['katak-terbang', 'Katak Terbang Jawa', 'Rhacophorus reinwardtii', 'Amfibi', 'Chordata', 'Amphibia', 'Anura', 'Rhacophoridae', 'Rhacophorus'],

  // Ikan & biota laut
  ['hiu-paus', 'Hiu Paus', 'Rhincodon typus', 'Ikan & Biota Laut', 'Chordata', 'Elasmobranchii', 'Orectolobiformes', 'Rhincodontidae', 'Rhincodon'],
  ['pari-manta', 'Pari Manta Oseanik', 'Mobula birostris', 'Ikan & Biota Laut', 'Chordata', 'Elasmobranchii', 'Myliobatiformes', 'Mobulidae', 'Mobula'],
  ['ikan-badut', 'Ikan Badut', 'Amphiprion ocellaris', 'Ikan & Biota Laut', 'Chordata', 'Actinopterygii', 'Perciformes', 'Pomacentridae', 'Amphiprion'],
  ['bintang-laut-biru', 'Bintang Laut Biru', 'Linckia laevigata', 'Ikan & Biota Laut', 'Echinodermata', 'Asteroidea', 'Valvatida', 'Ophidiasteridae', 'Linckia'],

  // Serangga
  ['kupu-kupu-raja-helena', 'Kupu-kupu Raja Helena', 'Troides helena', 'Serangga', 'Arthropoda', 'Insecta', 'Lepidoptera', 'Papilionidae', 'Troides'],
  ['ngengat-atlas', 'Ngengat Atlas (Kupu Gajah)', 'Attacus atlas', 'Serangga', 'Arthropoda', 'Insecta', 'Lepidoptera', 'Saturniidae', 'Attacus'],

  // TN Gunung Gede Pangrango (Jawa Barat)
  ['macan-tutul-jawa', 'Macan Tutul Jawa', 'Panthera pardus melas', 'Mamalia', 'Chordata', 'Mammalia', 'Carnivora', 'Felidae', 'Panthera'],
  ['kucing-hutan', 'Kucing Hutan (Kucing Kuwuk)', 'Prionailurus bengalensis', 'Mamalia', 'Chordata', 'Mammalia', 'Carnivora', 'Felidae', 'Prionailurus'],
  ['surili', 'Surili', 'Presbytis comata', 'Mamalia', 'Chordata', 'Mammalia', 'Primates', 'Cercopithecidae', 'Presbytis'],
  ['kukang-jawa', 'Kukang Jawa', 'Nycticebus javanicus', 'Mamalia', 'Chordata', 'Mammalia', 'Primates', 'Lorisidae', 'Nycticebus'],
  ['kijang', 'Kijang', 'Muntiacus muntjak', 'Mamalia', 'Chordata', 'Mammalia', 'Artiodactyla', 'Cervidae', 'Muntiacus'],
  ['landak-jawa', 'Landak Jawa', 'Hystrix javanica', 'Mamalia', 'Chordata', 'Mammalia', 'Rodentia', 'Hystricidae', 'Hystrix'],
  ['jelarang-hitam', 'Jelarang Hitam', 'Ratufa bicolor', 'Mamalia', 'Chordata', 'Mammalia', 'Rodentia', 'Sciuridae', 'Ratufa'],
  ['luntur-jawa', 'Luntur Jawa', 'Apalharpactes reinwardtii', 'Burung', 'Chordata', 'Aves', 'Trogoniformes', 'Trogonidae', 'Apalharpactes'],
  ['ciung-mungkal-jawa', 'Ciung-mungkal Jawa', 'Cochoa azurea', 'Burung', 'Chordata', 'Aves', 'Passeriformes', 'Turdidae', 'Cochoa'],
  ['celepuk-jawa', 'Celepuk Jawa', 'Otus angelinae', 'Burung', 'Chordata', 'Aves', 'Strigiformes', 'Strigidae', 'Otus'],
  ['puyuh-gonggong-jawa', 'Puyuh-gonggong Jawa', 'Arborophila javanica', 'Burung', 'Chordata', 'Aves', 'Galliformes', 'Phasianidae', 'Arborophila'],
  ['takur-bututut', 'Takur Bututut', 'Psilopogon corvinus', 'Burung', 'Chordata', 'Aves', 'Piciformes', 'Megalaimidae', 'Psilopogon'],
  ['kodok-merah', 'Kodok Merah', 'Leptophryne cruentata', 'Amfibi', 'Chordata', 'Amphibia', 'Anura', 'Bufonidae', 'Leptophryne'],
  ['katak-tanduk-jawa', 'Katak Tanduk Jawa', 'Megophrys montana', 'Amfibi', 'Chordata', 'Amphibia', 'Anura', 'Megophryidae', 'Megophrys'],
  ['katak-pohon-mutiara', 'Katak Pohon Mutiara', 'Rhacophorus margaritifer', 'Amfibi', 'Chordata', 'Amphibia', 'Anura', 'Rhacophoridae', 'Rhacophorus'],
]

const FLORA: Row[] = [
  // Bunga & tumbuhan ikonik
  ['padma-raksasa', 'Padma Raksasa', 'Rafflesia arnoldii', 'Bunga Ikonik', 'Tracheophyta', 'Magnoliopsida', 'Malpighiales', 'Rafflesiaceae', 'Rafflesia'],
  ['bunga-bangkai', 'Bunga Bangkai', 'Amorphophallus titanum', 'Bunga Ikonik', 'Tracheophyta', 'Liliopsida', 'Alismatales', 'Araceae', 'Amorphophallus'],
  ['edelweis-jawa', 'Edelweis Jawa', 'Anaphalis javanica', 'Bunga Ikonik', 'Tracheophyta', 'Magnoliopsida', 'Asterales', 'Asteraceae', 'Anaphalis'],
  ['kantong-semar', 'Kantong Semar', 'Nepenthes gracilis', 'Bunga Ikonik', 'Tracheophyta', 'Magnoliopsida', 'Caryophyllales', 'Nepenthaceae', 'Nepenthes'],
  ['teratai', 'Teratai (Lotus)', 'Nelumbo nucifera', 'Bunga Ikonik', 'Tracheophyta', 'Magnoliopsida', 'Proteales', 'Nelumbonaceae', 'Nelumbo'],
  ['melati-putih', 'Melati Putih', 'Jasminum sambac', 'Bunga Ikonik', 'Tracheophyta', 'Magnoliopsida', 'Lamiales', 'Oleaceae', 'Jasminum'],
  ['kamboja', 'Kamboja', 'Plumeria rubra', 'Bunga Ikonik', 'Tracheophyta', 'Magnoliopsida', 'Gentianales', 'Apocynaceae', 'Plumeria'],
  ['kembang-sepatu', 'Kembang Sepatu', 'Hibiscus rosa-sinensis', 'Bunga Ikonik', 'Tracheophyta', 'Magnoliopsida', 'Malvales', 'Malvaceae', 'Hibiscus'],
  ['cempaka-putih', 'Cempaka Putih', 'Magnolia × alba', 'Bunga Ikonik', 'Tracheophyta', 'Magnoliopsida', 'Magnoliales', 'Magnoliaceae', 'Magnolia'],

  // Anggrek
  ['anggrek-bulan', 'Anggrek Bulan', 'Phalaenopsis amabilis', 'Anggrek', 'Tracheophyta', 'Liliopsida', 'Asparagales', 'Orchidaceae', 'Phalaenopsis'],
  ['anggrek-hitam', 'Anggrek Hitam', 'Coelogyne pandurata', 'Anggrek', 'Tracheophyta', 'Liliopsida', 'Asparagales', 'Orchidaceae', 'Coelogyne'],

  // Pohon
  ['ulin', 'Ulin (Kayu Besi)', 'Eusideroxylon zwageri', 'Pohon', 'Tracheophyta', 'Magnoliopsida', 'Laurales', 'Lauraceae', 'Eusideroxylon'],
  ['meranti-merah', 'Meranti Merah', 'Shorea leprosula', 'Pohon', 'Tracheophyta', 'Magnoliopsida', 'Malvales', 'Dipterocarpaceae', 'Shorea'],
  ['cendana', 'Cendana', 'Santalum album', 'Pohon', 'Tracheophyta', 'Magnoliopsida', 'Santalales', 'Santalaceae', 'Santalum'],
  ['beringin', 'Beringin', 'Ficus benjamina', 'Pohon', 'Tracheophyta', 'Magnoliopsida', 'Rosales', 'Moraceae', 'Ficus'],
  ['jati', 'Jati', 'Tectona grandis', 'Pohon', 'Tracheophyta', 'Magnoliopsida', 'Lamiales', 'Lamiaceae', 'Tectona'],
  ['durian', 'Durian', 'Durio zibethinus', 'Pohon', 'Tracheophyta', 'Magnoliopsida', 'Malvales', 'Malvaceae', 'Durio'],
  ['damar', 'Damar', 'Agathis dammara', 'Pohon', 'Tracheophyta', 'Pinopsida', 'Pinales', 'Araucariaceae', 'Agathis'],
  ['kayu-putih', 'Kayu Putih', 'Melaleuca cajuputi', 'Pohon', 'Tracheophyta', 'Magnoliopsida', 'Myrtales', 'Myrtaceae', 'Melaleuca'],
  ['cemara-laut', 'Cemara Laut', 'Casuarina equisetifolia', 'Pohon', 'Tracheophyta', 'Magnoliopsida', 'Fagales', 'Casuarinaceae', 'Casuarina'],

  // Palem, bambu & pandan
  ['kelapa', 'Kelapa', 'Cocos nucifera', 'Palem, Bambu & Pandan', 'Tracheophyta', 'Liliopsida', 'Arecales', 'Arecaceae', 'Cocos'],
  ['rotan-manau', 'Rotan Manau', 'Calamus manan', 'Palem, Bambu & Pandan', 'Tracheophyta', 'Liliopsida', 'Arecales', 'Arecaceae', 'Calamus'],
  ['bambu-betung', 'Bambu Betung', 'Dendrocalamus asper', 'Palem, Bambu & Pandan', 'Tracheophyta', 'Liliopsida', 'Poales', 'Poaceae', 'Dendrocalamus'],
  ['pandan-laut', 'Pandan Laut', 'Pandanus tectorius', 'Palem, Bambu & Pandan', 'Tracheophyta', 'Liliopsida', 'Pandanales', 'Pandanaceae', 'Pandanus'],

  // Pesisir & perairan
  ['bakau-minyak', 'Bakau Minyak', 'Rhizophora apiculata', 'Pesisir & Perairan', 'Tracheophyta', 'Magnoliopsida', 'Malpighiales', 'Rhizophoraceae', 'Rhizophora'],
  ['lamun-tropika', 'Lamun Tropika', 'Enhalus acoroides', 'Pesisir & Perairan', 'Tracheophyta', 'Liliopsida', 'Alismatales', 'Hydrocharitaceae', 'Enhalus'],

  // Paku, sikas & lumut
  ['pakis-haji', 'Pakis Haji', 'Cycas rumphii', 'Paku, Sikas & Lumut', 'Tracheophyta', 'Cycadopsida', 'Cycadales', 'Cycadaceae', 'Cycas'],
  ['paku-tiang', 'Paku Tiang', 'Cyathea contaminans', 'Paku, Sikas & Lumut', 'Tracheophyta', 'Polypodiopsida', 'Cyatheales', 'Cyatheaceae', 'Cyathea'],
  ['lumut-gambut', 'Lumut Gambut', 'Sphagnum cuspidatum', 'Paku, Sikas & Lumut', 'Bryophyta', 'Sphagnopsida', 'Sphagnales', 'Sphagnaceae', 'Sphagnum'],

  // TN Gunung Gede Pangrango (Jawa Barat)
  ['rasamala', 'Rasamala', 'Altingia excelsa', 'Pohon', 'Tracheophyta', 'Magnoliopsida', 'Saxifragales', 'Altingiaceae', 'Altingia'],
  ['puspa', 'Puspa', 'Schima wallichii', 'Pohon', 'Tracheophyta', 'Magnoliopsida', 'Ericales', 'Theaceae', 'Schima'],
  ['saninten', 'Saninten', 'Castanopsis argentea', 'Pohon', 'Tracheophyta', 'Magnoliopsida', 'Fagales', 'Fagaceae', 'Castanopsis'],
  ['jamuju', 'Jamuju', 'Dacrycarpus imbricatus', 'Pohon', 'Tracheophyta', 'Pinopsida', 'Pinales', 'Podocarpaceae', 'Dacrycarpus'],
  ['cantigi-gunung', 'Cantigi Gunung', 'Vaccinium varingiifolium', 'Semak Pegunungan', 'Tracheophyta', 'Magnoliopsida', 'Ericales', 'Ericaceae', 'Vaccinium'],
  ['kantong-semar-gunung', 'Kantong Semar Gunung', 'Nepenthes gymnamphora', 'Bunga Ikonik', 'Tracheophyta', 'Magnoliopsida', 'Caryophyllales', 'Nepenthaceae', 'Nepenthes'],
  ['padma-rochussen', 'Padma Rochussen', 'Rafflesia rochussenii', 'Bunga Ikonik', 'Tracheophyta', 'Magnoliopsida', 'Malpighiales', 'Rafflesiaceae', 'Rafflesia'],
  ['paku-sarang-burung', 'Paku Sarang Burung', 'Asplenium nidus', 'Paku, Sikas & Lumut', 'Tracheophyta', 'Polypodiopsida', 'Polypodiales', 'Aspleniaceae', 'Asplenium'],
]

function toSpecies(kingdom: Kingdom) {
  return ([id, commonName, scientificName, group, phylum, cls, order, family, genus]: Row): Species => ({
    id,
    commonName,
    scientificName,
    group,
    taxonomy: { kingdom, phylum, class: cls, order, family, genus },
  })
}

export const SPECIES: Species[] = [...FAUNA.map(toSpecies('Animalia')), ...FLORA.map(toSpecies('Plantae'))]

const BY_ID = new Map(SPECIES.map((s) => [s.id, s]))

export function getSpecies(id: string): Species | undefined {
  return BY_ID.get(id)
}

/** Kawasan konservasi/wisata beserta jenis yang tercatat di sana (untuk filter cepat di dropdown). */
export interface Area {
  id: string
  name: string
  shortName: string
  speciesIds: string[]
}

export const AREAS: Area[] = [
  {
    id: 'tnggp',
    name: 'Taman Nasional Gunung Gede Pangrango',
    shortName: 'TN Gede Pangrango',
    speciesIds: [
      // Fauna
      'macan-tutul-jawa', 'kucing-hutan', 'owa-jawa', 'surili', 'lutung-jawa', 'kukang-jawa', 'kijang', 'landak-jawa',
      'jelarang-hitam', 'elang-jawa', 'luntur-jawa', 'ciung-mungkal-jawa', 'celepuk-jawa', 'puyuh-gonggong-jawa',
      'takur-bututut', 'kodok-merah', 'katak-tanduk-jawa', 'katak-pohon-mutiara',
      // Flora
      'rasamala', 'puspa', 'saninten', 'jamuju', 'edelweis-jawa', 'cantigi-gunung', 'kantong-semar-gunung',
      'padma-rochussen', 'paku-tiang', 'paku-sarang-burung',
    ],
  },
]

export function speciesInArea(areaId: string, list: Species[] = SPECIES): Species[] {
  const area = AREAS.find((a) => a.id === areaId)
  if (!area) return list
  const ids = new Set(area.speciesIds)
  return list.filter((s) => ids.has(s.id))
}

export const KINGDOM_LABEL: Record<Kingdom, string> = {
  Animalia: 'Fauna',
  Plantae: 'Flora',
}

export const TAXON_RANKS: { key: keyof Taxonomy; label: string }[] = [
  { key: 'kingdom', label: 'Kingdom' },
  { key: 'phylum', label: 'Filum' },
  { key: 'class', label: 'Kelas' },
  { key: 'order', label: 'Ordo' },
  { key: 'family', label: 'Famili' },
  { key: 'genus', label: 'Genus' },
]

/** Kelompokkan jenis per kingdom lalu per grup tampilan, urut abjad. */
export function groupSpecies(list: Species[]): { kingdom: Kingdom; groups: { name: string; items: Species[] }[] }[] {
  return (['Animalia', 'Plantae'] as Kingdom[])
    .map((kingdom) => {
      const groups = new Map<string, Species[]>()
      for (const s of list) {
        if (s.taxonomy.kingdom !== kingdom) continue
        if (!groups.has(s.group)) groups.set(s.group, [])
        groups.get(s.group)!.push(s)
      }
      return {
        kingdom,
        groups: [...groups.entries()].map(([name, items]) => ({
          name,
          items: items.sort((a, b) => a.commonName.localeCompare(b.commonName, 'id')),
        })),
      }
    })
    .filter((k) => k.groups.length > 0)
}

export function searchSpecies(query: string, list: Species[] = SPECIES): Species[] {
  const q = query.trim().toLowerCase()
  if (!q) return list
  return list.filter((s) =>
    [s.commonName, s.scientificName, s.group, s.taxonomy.family, s.taxonomy.genus].some((v) => v.toLowerCase().includes(q)),
  )
}
