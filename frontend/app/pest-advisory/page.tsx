'use client';

import { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import { Bug, Shield, AlertTriangle, ChevronDown, ChevronUp, Sprout } from 'lucide-react';

const PEST_ADVISORY_DATA: Record<string, {
  commonName: string;
  scientificName: string;
  pests: Array<{ name: string; description: string; symptoms: string[]; prevention: string[]; treatment: string[] }>;
  diseases: Array<{ name: string; description: string; symptoms: string[]; prevention: string[]; treatment: string[] }>;
}> = {
  rice: {
    commonName: 'Rice (Paddy)',
    scientificName: 'Oryza sativa',
    pests: [
      {
        name: 'Stem Borer',
        description: 'Larvae bore into rice stems causing "dead hearts" and "white ears".',
        symptoms: ['Dead central shoot (dead heart)', 'White unfilled grains (white ear)', 'Holes in stems near water level'],
        prevention: ['Maintain proper spacing', 'Avoid excess nitrogen fertilization', 'Use resistant varieties', 'Install light traps'],
        treatment: ['Apply Cartap hydrochloride 4% G', 'Spray Chlorantraniliprole 18.5% SC', 'Release Trichogramma japonicus egg parasitoids'],
      },
      {
        name: 'Brown Plant Hopper (BPH)',
        description: 'Sucks sap from base of plants causing hopper burn and transmitting viruses.',
        symptoms: ['Yellowing and browning of leaves starting from base', 'Hopper burn - drying of plants', 'Honey dew secretion promoting sooty mold'],
        prevention: ['Avoid excessive nitrogen use', 'Maintain optimal planting density', 'Use resistant varieties', 'Remove grassy weeds from field bunds'],
        treatment: ['Apply Flonicamid 50% WG', 'Spray Dinotefuran 20% SG', 'Use Imidacloprid 17.8% SL as foliar spray'],
      },
      {
        name: 'Rice Hispa',
        description: 'Adult beetles scrape chlorophyll from leaves; larvae mine into leaves.',
        symptoms: ['White streaks on leaves from scraping', 'Blister-like patches on leaves', 'Reduced photosynthesis and plant vigor'],
        prevention: ['Early planting', 'Use resistant varieties', 'Maintain field hygiene', 'Avoid water stagnation'],
        treatment: ['Sprank Carbendazim 50% WP', 'Apply Quinalphos 25% EC', 'Use Phosphamidon 40% SL'],
      },
    ],
    diseases: [
      {
        name: 'Blast',
        description: 'Fungal disease caused by Magnaporthe oryzae. Can devastate entire fields.',
        symptoms: ['Diamond-shaped lesions on leaves', 'Neck rot causing panicle blast', 'White lesions with grey centers'],
        prevention: ['Use blast-resistant varieties', 'Avoid excess nitrogen', 'Maintain proper water management', 'Use treated seeds'],
        treatment: ['Spray Tricyclazole 75% WP', 'Apply Isoprothiolane 40% EC', 'Use Carbendazim 50% WP'],
      },
      {
        name: 'Bacterial Leaf Blight',
        description: 'Bacterial disease caused by Xanthomonas oryzae pv. oryzae.',
        symptoms: ['Yellow streaks along leaf veins', 'Leaf tips turning yellow to white', 'Bacterial ooze on cut stems in drops'],
        prevention: ['Use resistant varieties', 'Maintain balanced nitrogen levels', 'Ensure proper drainage', 'Use clean seeds'],
        treatment: ['Spray Copper hydroxide 77% WP', 'Apply Streptomycin sulphate', 'Remove and destroy infected plant debris'],
      },
      {
        name: 'Sheath Blight',
        description: 'Fungal disease caused by Rhizoctonia solani, affecting sheaths and leaves.',
        symptoms: ['Oval greenish-grey lesions on leaf sheaths', 'Lesions expanding and merging', 'Plant lodging in severe cases'],
        prevention: ['Reduce planting density', 'Avoid excess nitrogen', 'Maintain proper water levels', 'Use resistant varieties'],
        treatment: ['Apply Validamycin 3% L', 'Spray Hexaconazole 5% EC', 'Use Carbendazim 50% WP as foliar spray'],
      },
    ],
  },
  wheat: {
    commonName: 'Wheat',
    scientificName: 'Triticum aestivum',
    pests: [
      {
        name: 'Aphids',
        description: 'Small sap-sucking insects that cluster on leaves and stems.',
        symptoms: ['Curling and yellowing of leaves', 'Stunted growth', 'Honey dew on leaves', 'Colonies visible on undersides of leaves'],
        prevention: ['Use resistant varieties', 'Maintain crop rotation', 'Encourage natural predators', 'Avoid late sowing'],
        treatment: ['Sprank Imidacloprid 17.8% SL', 'Apply Thiamethoxam 25% WG', 'Use Dimethoate 30% EC'],
      },
      {
        name: 'Termites',
        description: 'Feed on roots and base of stems causing plant death.',
        symptoms: ['Plants drying up in patches', 'Damaged root system', 'Hollow stems at base', 'Mud galleries on stem base'],
        prevention: ['Deep plowing before sowing', 'Remove previous crop debris', 'Treat seeds with insecticide', 'Maintain moisture levels'],
        treatment: ['Apply Chlorpyriphos 20% EC in soil', 'Use Fipronil 5% SC as seed treatment', 'Drench soil with Imidacloprid'],
      },
      {
        name: 'Army Worm',
        description: 'Larvae feed voraciously on leaves, can defoliate entire fields.',
        symptoms: ['Skeletonized leaves', 'Large areas of crop defoliated', 'Larvae visible on plants at night'],
        prevention: ['Monitor fields regularly', 'Maintain field sanitation', 'Use pheromone traps', 'Encourage natural enemies'],
        treatment: ['Sprank Emamectin benzoate 5% SG', 'Apply Quinalphos 25% EC', 'Use Cartap hydrochloride 4% G'],
      },
    ],
    diseases: [
      {
        name: 'Rust (Yellow/ Brown/ Black)',
        description: 'Fungal disease causing pustules on leaves reducing yield.',
        symptoms: ['Yellow, brown or black pustules on leaves', 'Premature leaf drying', 'Reduced grain filling'],
        prevention: ['Use rust-resistant varieties', 'Timely sowing', 'Avoid susceptible varieties', 'Balanced fertilization'],
        treatment: ['Spray Propiconazole 25% EC', 'Apply Tebuconazole 25.9% EC', 'Use Mancozeb 75% WP'],
      },
      {
        name: 'Karnal Bunt',
        description: 'Fungal disease affecting grains, causing musty smell.',
        symptoms: ['Partial bunting of grains', 'Musty foul smell of affected grains', 'Dark powdery mass in place of grain'],
        prevention: ['Use resistant varieties', 'Treat seeds with Carbendazim', 'Avoid overhead irrigation', 'Maintain field hygiene'],
        treatment: ['Seed treatment with Carbendazim 50% WP', 'Spray Propiconazole at flag leaf stage', 'Use Thiophanate methyl'],
      },
      {
        name: 'Powdery Mildew',
        description: 'White powdery fungal growth on leaves reducing photosynthesis.',
        symptoms: ['White powdery patches on leaves', 'Premature senescence', 'Reduced grain weight'],
        prevention: ['Use resistant varieties', 'Maintain proper spacing', 'Avoid excess nitrogen', 'Ensure good air circulation'],
        treatment: ['Spray Sulphur 80% WP', 'Apply Carbendazim 50% WP', 'Use Triadimefon 25% WP'],
      },
    ],
  },
  maize: {
    commonName: 'Maize (Corn)',
    scientificName: 'Zea mays',
    pests: [
      {
        name: 'Fall Armyworm',
        description: 'Highly invasive pest causing severe leaf damage.',
        symptoms: ['Window-pane feeding on young leaves', 'Frass near growing point', 'Damaged whorl and developing ear'],
        prevention: ['Monitor fields weekly', 'Use pheromone traps', 'Plant early', 'Intercrop with legumes'],
        treatment: ['Apply Emamectin benzoate 5% SG', 'Sprank Chlorantraniliprole 5% SC', 'Use Spinetoram 11.7% SC'],
      },
      {
        name: 'Stem Borer',
        description: 'Larvae bore into stems causing dead hearts.',
        symptoms: ['Dead central shoot', 'Shot holes in leaves', 'Sawdust-like frass near entry holes'],
        prevention: ['Use resistant hybrids', 'Install bird perches', 'Remove crop residue', 'Early planting'],
        treatment: ['Apply Carbofuran 3% CG at base', 'Spray Cartap hydrochloride 4% G', 'Release Trichogramma egg parasitoids'],
      },
      {
        name: 'Fruit and Ear Borer',
        description: 'Larvae feed on developing ears causing direct yield loss.',
        symptoms: ['Holes in developing ears', 'Fecal matter on ear surface', 'Fungal infection on damaged ears'],
        prevention: ['Ear tip oil application', 'Use resistant varieties', 'Destroy crop residues', 'Use pheromone traps'],
        treatment: ['Apply Carbaryl 50% WP on ear tips', 'Spray Chlorantraniliprole', 'Use Quinalphos 25% EC'],
      },
    ],
    diseases: [
      {
        name: 'Turcic Leaf Blight',
        description: 'Fungal disease causing long rectangular lesions on leaves.',
        symptoms: ['Long tan to brown lesions on leaves', 'Lesions with grey centers', 'Premature leaf death'],
        prevention: ['Use resistant hybrids', 'Crop rotation', 'Remove infected debris', 'Balanced fertilization'],
        treatment: ['Spray Mancozeb 75% WP', 'Apply Carbendazim 50% WP', 'Use Chlorothalonil 75% WP'],
      },
      {
        name: 'Downy Mildew',
        description: 'Systemic fungal disease causing yellowing and stunting.',
        symptoms: ['Downward curling of leaf margins', 'Creamy white growth on lower leaf surface', 'Stunted plants with barren ears'],
        prevention: ['Use resistant hybrids', 'Treat seeds with metalaxyl', 'Drain waterlogged fields', 'Remove infected plants early'],
        treatment: ['Seed treatment with Metalaxyl 35% WS', 'Spray Metalaxyl + Mancozeb', 'Uproot and destroy infected plants'],
      },
      {
        name: 'Common Rust',
        description: 'Fungal disease producing cinnamon-brown pustules on leaves.',
        symptoms: ['Small circular to elongated brown pustules', 'Both leaf surfaces affected', 'Premature leaf senescence'],
        prevention: ['Plant resistant hybrids', 'Timely sowing', 'Avoid late season planting', 'Maintain field hygiene'],
        treatment: ['Spray Propiconazole 25% EC', 'Apply Triadimefon 25% WP', 'Use Mancozeb 75% WP'],
      },
    ],
  },
  cotton: {
    commonName: 'Cotton',
    scientificName: 'Gossypium spp.',
    pests: [
      {
        name: 'Bollworm (American, Spotted, Red)',
        description: 'Major pest complex causing direct boll damage.',
        symptoms: ['Holes in squares and bolls', 'Larval entry holes with frass', 'Premature boll opening', 'Dark excreta on boll surface'],
        prevention: ['Install pheromone traps', 'Use Bt cotton varieties', 'Intercrop with pigeon pea', 'Destroy alternate hosts'],
        treatment: ['Apply Emamectin benzoate 5% SG', 'Sprank Chlorantraniliprole 18.5% EW', 'Use Quinalphos 25% EC'],
      },
      {
        name: 'Whitefly',
        description: 'Sucks sap and transmits cotton leaf curl virus.',
        symptoms: ['Yellowing and curling of leaves', 'Honey dew and sooty mold', 'Stunted growth', 'Leaf curling with vein thickening'],
        prevention: ['Use resistant varieties', 'Maintain field hygiene', 'Yellow sticky traps', 'Avoid excessive nitrogen'],
        treatment: ['Apply Dinotefuran 20% SG', 'Sprank Pyriproxyfen 10% EC', 'Use Flonicamid 50% WG'],
      },
      {
        name: 'Aphids',
        description: 'Suck sap from leaves and transmit viruses.',
        symptoms: ['Curling and yellowing of leaves', 'Honey dew secretion', 'Stunted growth in young plants'],
        prevention: ['Use resistant varieties', 'Conserve natural enemies', 'Avoid late planting', 'Balanced fertilization'],
        treatment: ['Spray Imidacloprid 17.8% SL', 'Apply Thiamethoxam 25% WG', 'Use Dimethoate 30% EC'],
      },
    ],
    diseases: [
      {
        name: 'Fusarium Wilt',
        description: 'Soil-borne fungal disease causing vascular wilting.',
        symptoms: ['Yellowing of lower leaves', 'Vascular browning of stem', 'Leaf curling and shedding', 'Plant death'],
        prevention: ['Use resistant varieties', 'Crop rotation with non-host crops', 'Soil solarization', 'Balanced nutrition'],
        treatment: ['Soil drench with Carbendazim 50% WP', 'Use Trichoderma viride as bio-agent', 'Apply Thiophanate methyl'],
      },
      {
        name: 'Bacterial Blight',
        description: 'Bacterial disease causing angular leaf spots and boll rot.',
        symptoms: ['Water-soaked angular leaf spots', 'Bacterial ooze on leaf surface', 'Boll rot with blackened locules'],
        prevention: ['Use resistant varieties', 'Treat seeds with streptomycin', 'Avoid overhead irrigation', 'Remove infected debris'],
        treatment: ['Spray Copper hydroxide 77% WP', 'Apply Streptomycin sulphate 90% SP', 'Use Kasugamycin 2% SL'],
      },
      {
        name: 'Verticillium Wilt',
        description: 'Soil-borne fungal disease causing progressive wilting.',
        symptoms: ['V-shaped yellowing on leaves', 'Interveinal chlorosis', 'Vascular discoloration', 'Defoliation'],
        prevention: ['Crop rotation for 2-3 years', 'Use tolerant varieties', 'Improve soil drainage', 'Avoid waterlogging'],
        treatment: ['Soil application of Trichoderma', 'Apply Carbendazim as soil drench', 'Remove and destroy infected plants'],
      },
    ],
  },
  sugarcane: {
    commonName: 'Sugarcane',
    scientificName: 'Saccharum officinarum',
    pests: [
      {
        name: 'Early Shoot Borer',
        description: 'Larvae bore into growing shoot causing dead hearts.',
        symptoms: ['Dead central shoot in young plants', 'Entry holes with frass', 'Reduced tiller count'],
        prevention: ['Plant healthy setts', 'Timely planting', 'Remove affected shoots', 'Use resistant varieties'],
        treatment: ['Apply Cartap hydrochloride 4% G', 'Inject Chlorantraniliprole at base', 'Use Fipronil 5% SC on setts'],
      },
      {
        name: 'Top Borer',
        description: 'Larvae feed inside the top internores causing damage.',
        symptoms: ['Dead top with flag leaf', 'Parallel rows of holes on leaf', 'Sawdust-like frass from bored internodes'],
        prevention: ['Use resistant varieties', 'Install pheromone traps', 'Destroy egg masses', 'Timely harvest'],
        treatment: ['Apply Cartap hydrochloride 4% G', 'Sprank Emamectin benzoate 5% SG', 'Release Trichogramma parasites'],
      },
      {
        name: 'Termites',
        description: 'Attack base of stalks, especially during drought conditions.',
        symptoms: ['Drying of plants', 'Mud galleries on stalk base', 'Damaged root zone'],
        prevention: ['Deep plowing', 'Apply neem cake', 'Treat setts with insecticide', 'Maintain moisture'],
        treatment: ['Apply Chlorpyriphos 20% EC in soil', 'Use Fipronil 5% SC', 'Drench with Imidacloprid'],
      },
    ],
    diseases: [
      {
        name: 'Red Rot',
        description: 'Fungal disease causing internal red rot of stalks.',
        symptoms: ['Reddening of internal tissue', 'White patches with red margins', 'Fermented alcoholic smell'],
        prevention: ['Use disease-free setts', 'Treat setts with hot water treatment', 'Remove infected stubble', 'Use resistant varieties'],
        treatment: ['Hot water treatment of setts at 52°C', 'Apply Carbendazim 50% WP', 'Use Trichoderma viride as bio-agent'],
      },
      {
        name: 'Smosaic',
        description: 'Viral disease causing mosaic symptoms on leaves.',
        symptoms: ['Mottling of light and dark green areas', 'Stunted growth', 'Reduced juice quality'],
        prevention: ['Use virus-free setts', 'Control aphid vectors', 'Remove infected plants', 'Plant resistant varieties'],
        treatment: ['No cure; use preventive measures', 'Control aphid vectors with insecticides', 'Roguing of infected plants'],
      },
      {
        name: 'Wilt',
        description: 'Fungal disease causing wilting and death of plants.',
        symptoms: ['Wilting of young plants', 'Browning of vascular tissue', 'Root decay'],
        prevention: ['Use resistant varieties', 'Crop rotation', 'Improve drainage', 'Use healthy setts'],
        treatment: ['Soil application of Trichoderma', 'Apply Carbendazim as soil drench', 'Remove and destroy infected plants'],
      },
    ],
  },
  groundnut: {
    commonName: 'Groundnut (Peanut)',
    scientificName: 'Arachis hypogaea',
    pests: [
      {
        name: 'Spodoptera (Tobacco Caterpillar)',
        description: 'Defoliating pest that feeds on leaves and pods.',
        symptoms: ['Skeletonized leaves', 'Large irregular holes in leaves', 'Pod damage during pegging stage'],
        prevention: ['Light traps', 'Intercropping with cereals', 'Monitor regularly', 'Conserve natural enemies'],
        treatment: ['Sprank Emamectin benzoate 5% SG', 'Apply Chlorantraniliprole 18.5% EW', 'Use Bt-based formulations'],
      },
      {
        name: 'Aphids',
        description: 'Suck sap and transmit viral diseases.',
        symptoms: ['Leaf curling', 'Stunted growth', 'Honey dew on leaves'],
        prevention: ['Use resistant varieties', 'Timely sowing', 'Conserve predators', 'Balanced fertilization'],
        treatment: ['Spray Imidacloprid 17.8% SL', 'Apply Thiamethoxam 25% WG', 'Use Flonicamid 50% WG'],
      },
      {
        name: 'White Grub',
        description: 'Soil-dwelling larvae that feed on roots.',
        symptoms: ['Wilting and drying of plants', 'Damaged root system', 'Lodging of plants'],
        prevention: ['Deep plowing in summer', 'Remove weeds from field bunds', 'Light traps for adults', 'Crop rotation'],
        treatment: ['Apply Chlorpyriphos 20% EC in soil', 'Use Carbaryl 5% DP', 'Apply Cartap hydrochloride 4% G'],
      },
    ],
    diseases: [
      {
        name: 'Late Leaf Spot',
        description: 'Fungal disease causing circular brown spots on leaves.',
        symptoms: ['Dark brown circular spots on leaves', 'Premature defoliation', 'Reduced pod filling'],
        prevention: ['Use resistant varieties', 'Crop rotation', 'Maintain field hygiene', 'Balanced nutrition'],
        treatment: ['Spray Mancozeb 75% WP', 'Apply Carbendazim 50% WP', 'Use Chlorothalonil 75% WP'],
      },
      {
        name: 'Collar Rot',
        description: 'Fungal disease attacking stem base and collar region.',
        symptoms: ['Brownish-black lesion at stem base', 'Wilting and death of seedlings', 'Rotting of stem tissue'],
        prevention: ['Use healthy seeds', 'Seed treatment with fungicide', 'Avoid waterlogging', 'Crop rotation'],
        treatment: ['Seed treatment with Carbendazim 50% WP', 'Soil drench with Mancozeb', 'Use Trichoderma as bio-agent'],
      },
      {
        name: 'Leaf Rust',
        description: 'Fungal disease causing powdery pustules on leaf undersides.',
        symptoms: ['Orange-brown pustules on leaf undersides', 'Premature leaf fall', 'Reduced vigor'],
        prevention: ['Use resistant varieties', 'Balanced fertilization', 'Timely sowing', 'Field sanitation'],
        treatment: ['Spray Propiconazole 25% EC', 'Apply Sulphur 80% WP', 'Use Mancozeb 75% WP'],
      },
    ],
  },
  soybean: {
    commonName: 'Soybean',
    scientificName: 'Glycine max',
    pests: [
      {
        name: 'Girdle Beetle',
        description: 'Adults girdle the stem base causing plant drying.',
        symptoms: ['Circular cuts on stem base', 'Plant toppling over', 'Dried and dead plants in patches'],
        prevention: ['Deep summer plowing', 'Crop rotation', 'Remove crop residues', 'Light traps for adults'],
        treatment: ['Apply Chlorpyriphos 20% EC at stem base', 'Sprank Carbaryl 5% DP', 'Use Cartap hydrochloride 4% G'],
      },
      {
        name: 'Pod Borer',
        description: 'Larvae feed inside pods causing direct yield loss.',
        symptoms: ['Holes in pods', 'Damaged seeds', 'Webbing and frass on pods'],
        prevention: ['Monitor fields during flowering', 'Use pheromone traps', 'Intercropping', 'Conserve natural enemies'],
        treatment: ['Sprank Emamectin benzoate 5% SG', 'Apply Chlorantraniliprole', 'Use Quinalphos 25% EC'],
      },
      {
        name: 'Leaf Miner',
        description: 'Larvae mine inside leaves causing serpentine galleries.',
        symptoms: ['Serpentine tunnels in leaves', 'White blotches on leaves', 'Reduced photosynthesis'],
        prevention: ['Use resistant varieties', 'Remove early affected leaves', 'Conserve parasitoids', 'Balanced fertilization'],
        treatment: ['Spray Dimethoate 30% EC', 'Apply Phosphamidon 40% SL', 'Use Imidacloprid 17.8% SL'],
      },
    ],
    diseases: [
      {
        name: 'Rust',
        description: 'Fungal disease producing reddish-brown pustules.',
        symptoms: ['Small raised pustules on leaves', 'Both leaf surfaces affected', 'Premature defoliation'],
        prevention: ['Use resistant varieties', 'Timely sowing', 'Balanced fertilization', 'Crop rotation'],
        treatment: ['Spray Propiconazole 25% EC', 'Apply Mancozeb 75% WP', 'Use Triadimefon 25% WP'],
      },
      {
        name: 'Bacterial Pustule',
        description: 'Bacterial disease causing small raised bumps on leaves.',
        symptoms: ['Small yellowish raised pustules', 'Chlorotic halo around pustules', 'Premature leaf drop'],
        prevention: ['Use resistant varieties', 'Maintain field hygiene', 'Avoid overhead irrigation', 'Balanced nutrition'],
        treatment: ['Spray Copper hydroxide 77% WP', 'Apply Streptomycin sulphate', 'Remove infected debris'],
      },
      {
        name: 'Root Rot',
        description: 'Soil-borne fungal disease causing root decay.',
        symptoms: ['Browning and rotting of roots', 'Wilting of plants', 'Stunted growth'],
        prevention: ['Crop rotation', 'Well-drained fields', 'Use healthy seeds', 'Seed treatment with fungicide'],
        treatment: ['Seed treatment with Carbendazim', 'Soil application of Trichoderma', 'Improve field drainage'],
      },
    ],
  },
};

function PestCard({ pest, type }: { pest: { name: string; description: string; symptoms: string[]; prevention: string[]; treatment: string[] }; type: 'pest' | 'disease' }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="card overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          {type === 'pest' ? (
            <Bug className="w-5 h-5 text-red-400 flex-shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />
          )}
          <span className="font-medium text-dark">{pest.name}</span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>
      {open && (
        <div className="px-5 pb-5 space-y-4 border-t border-gray-100 pt-4">
          <p className="text-sm text-gray-600">{pest.description}</p>

          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Symptoms</h4>
            <div className="space-y-1.5">
              {pest.symptoms.map((s, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-gray-700">
                  <div className="w-1.5 h-1.5 bg-red-400 rounded-full mt-1.5 flex-shrink-0" />
                  {s}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Prevention</h4>
            <div className="space-y-1.5">
              {pest.prevention.map((p, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-gray-700">
                  <Shield className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                  {p}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Treatment</h4>
            <div className="space-y-1.5">
              {pest.treatment.map((t, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-gray-700">
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-1.5 flex-shrink-0" />
                  {t}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PestAdvisoryPage() {
  const [selectedCrop, setSelectedCrop] = useState('');

  const cropKeys = Object.keys(PEST_ADVISORY_DATA);
  const advisory = selectedCrop ? PEST_ADVISORY_DATA[selectedCrop] : null;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="page-container">
        <div className="mb-8">
          <h1 className="page-title">Pest & Disease Advisory</h1>
          <p className="text-gray-600">
            Select a crop to view common pests, diseases, and recommended prevention and treatment measures.
          </p>
        </div>

        <div className="max-w-md mb-8">
          <label className="label-text">Select Crop</label>
          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            className="input-field"
          >
            <option value="">Choose a crop...</option>
            {cropKeys.map((key) => (
              <option key={key} value={key}>{PEST_ADVISORY_DATA[key].commonName}</option>
            ))}
          </select>
        </div>

        {!selectedCrop ? (
          <div className="text-center py-16">
            <Sprout className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Select a crop above to view pest and disease advisory.</p>
            <p className="text-gray-400 text-sm mt-2">
              {cropKeys.length} crops available
            </p>
          </div>
        ) : advisory ? (
          <div className="space-y-8">
            <div className="card p-5">
              <h2 className="text-lg font-semibold text-dark">{advisory.commonName}</h2>
              <p className="text-sm text-gray-500 italic">{advisory.scientificName}</p>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-dark mb-4 flex items-center gap-2">
                <Bug className="w-5 h-5 text-red-500" />
                Common Pests ({advisory.pests.length})
              </h2>
              <div className="space-y-3">
                {advisory.pests.map((pest) => (
                  <PestCard key={pest.name} pest={pest} type="pest" />
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-dark mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                Common Diseases ({advisory.diseases.length})
              </h2>
              <div className="space-y-3">
                {advisory.diseases.map((disease) => (
                  <PestCard key={disease.name} pest={disease} type="disease" />
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
