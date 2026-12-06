import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ParticleBg from '../components/ParticleBg';
import ErrorBoundary from '../components/ErrorBoundary';
import PlaceholderGame from '../games/PlaceholderGame';
import { GAMES_LIST, NEON_COLORS } from '../utils/constants';
import { usePlayerName, useGameLeaderboard, recordScore, DEFAULT_PLAYER_NAME } from '../hooks/useLeaderboard';
import { getGameGuide } from '../data/gameGuides';
import { getDailyGame, getHighScore, markDailyPlayed, recordPlay, updateDailyScore } from '../lib/playerData';
import { exportGameSave, importSaveArchive, recordGameSave } from '../utils/saveManager';

interface GameComponentProps {
  gameId: string;
  gameName: string;
  category: string;
  onExit: () => void;
  onScoreUpdate: (score: number) => void;
  onGameOver: (score: number) => void;
}

type GameComponentType = React.ComponentType<GameComponentProps>;

const gameImports: Record<string, () => Promise<{ default?: GameComponentType }>> = {
'2048': () => import('../games/Game2048/Game2048'),
  '2048battle': () => import('../games/2048battle/2048battle'),
  'aamissile': () => import('../games/AAMissile/AAMissile'),
  'abandonedhospital': () => import('../games/Abandonedhospital/Abandonedhospital'),
  'agar': () => import('../games/Agar/Agar'),
  'ai2048': () => import('../games/Ai2048/Ai2048'),
  'aiart': () => import('../games/Aiart/Aiart'),
  'aichallenge': () => import('../games/Aichallenge/Aichallenge'),
  'aicoop': () => import('../games/Aicoop/Aicoop'),
  'aimahjong': () => import('../games/Aimahjong/Aimahjong'),
  'aipoker': () => import('../games/Aipoker/Aipoker'),
  'aiquiz': () => import('../games/Aiquiz/Aiquiz'),
  'airockpaperscissors': () => import('../games/Airockpaperscissors/Airockpaperscissors'),
  'aistrategy': () => import('../games/Aistrategy/Aistrategy'),
  'aitournament': () => import('../games/Aitournament/Aitournament'),
  'algorithm': () => import('../games/Algorithm/Algorithm'),
  'alieninvasion': () => import('../games/AlienInvasion/AlienInvasion'),
  'ambiguousfigure': () => import('../games/Ambiguousfigure/Ambiguousfigure'),
  'anagram': () => import('../games/Anagram/Anagram'),
  'angrybirds': () => import('../games/AngryBirds/AngryBirds'),
  'animalchess': () => import('../games/AnimalChess/AnimalChess'),
  'animalkingdom': () => import('../games/Animalkingdom/Animalkingdom'),
  'animalmatch': () => import('../games/AnimalMatch/AnimalMatch'),
  'apacheattack': () => import('../games/ApacheAttack/ApacheAttack'),
  'archery3d': () => import('../games/Archery3d/Archery3d'),
  'architect': () => import('../games/Architect/Architect'),
  'arcticsurvival': () => import('../games/Arcticsurvival/Arcticsurvival'),
  'artgallery': () => import('../games/ArtGallery/ArtGallery'),
  'asteroids': () => import('../games/Asteroids/Asteroids'),
  'baccarat': () => import('../games/Baccarat/Baccarat'),
  'backgammon': () => import('../games/Backgammon/Backgammon'),
  'badminton': () => import('../games/Badminton/Badminton'),
  'bakerytycoon': () => import('../games/Bakerytycoon/Bakerytycoon'),
  'ballio': () => import('../games/BallIO/BallIO'),
  'banktycoon': () => import('../games/Banktycoon/Banktycoon'),
  'basketballshoot': () => import('../games/BasketballShoot/BasketballShootGame'),
  'beachparkour': () => import('../games/Beachparkour/Beachparkour'),
  'beatbattle': () => import('../games/BeatBattle/BeatBattle'),
  'beatbox': () => import('../games/Beatbox/Beatbox'),
  'beateditor': () => import('../games/Beateditor/Beateditor'),
  'beatracer': () => import('../games/BeatRacer/BeatRacer'),
  'beatrun': () => import('../games/BeatRun/BeatRun'),
  'beatsaber': () => import('../games/Beatsaber/Beatsaber'),
  'beekeeper': () => import('../games/Beekeeper/Beekeeper'),
  'bejeweled': () => import('../games/Bejeweled/Bejeweled'),
  'bikestunt': () => import('../games/Bikestunt/Bikestunt'),
  'billiards': () => import('../games/Billiards/Billiards'),
  'birdcare': () => import('../games/Birdcare/Birdcare'),
  'birdwatcher': () => import('../games/Birdwatcher/Birdwatcher'),
  'blackjack': () => import('../games/Blackjack/Blackjack'),
  'blockbuilder': () => import('../games/BlockBuilder/BlockBuilder'),
  'bloonstd': () => import('../games/Bloonstd/Bloonstd'),
  'boardgamebattle': () => import('../games/Boardgamebattle/Boardgamebattle'),
  'boatdriver': () => import('../games/Boatdriver/Boatdriver'),
  'bomberman': () => import('../games/Bomberman/Bomberman'),
  'bounce': () => import('../games/Bounce/Bounce'),
  'bowling': () => import('../games/Bowling/Bowling'),
  'bowling3d': () => import('../games/Bowling3d/Bowling3d'),
  'bowlingmaster': () => import('../games/BowlingMaster/BowlingMaster'),
  'bowlingmaster2': () => import('../games/BowlingMaster2/BowlingMaster2'),
  'boxing': () => import('../games/Boxing/Boxing'),
  'boxingchamp': () => import('../games/Boxingchamp/Boxingchamp'),
  'braintest': () => import('../games/BrainTest/BrainTest'),
  'brawlstars': () => import('../games/BrawlStars/BrawlStars'),
  'breakout': () => import('../games/Breakout/Breakout'),
  'bridge': () => import('../games/Bridge/Bridge'),
  'bubblepop': () => import('../games/BubblePop/BubblePop'),
  'bubbleshooter': () => import('../games/BubbleShooter/BubbleShooter'),
  'budgeting': () => import('../games/Budgeting/Budgeting'),
  'bulletheaven': () => import('../games/BulletHeaven/BulletHeaven'),
  'bunnyhunter': () => import('../games/BunnyHunter/BunnyHunter'),
  'burgermaker': () => import('../games/Burgermaker/Burgermaker'),
  'busdriver': () => import('../games/Busdriver/Busdriver'),
  'butterflyvalley': () => import('../games/Butterflyvalley/Butterflyvalley'),
  'cakemaker': () => import('../games/Cakemaker/Cakemaker'),
  'calculator': () => import('../games/Calculator/Calculator'),
  'candle': () => import('../games/Candle/Candle'),
  'candyblast': () => import('../games/Candyblast/Candyblast'),
  'candycrush': () => import('../games/CandyCrush/CandyCrush'),
  'carnival3d': () => import('../games/Carnival3d/Carnival3d'),
  'castlemaze': () => import('../games/Castlemaze/Castlemaze'),
  'catapultdefense': () => import('../games/CatapultDefense/CatapultDefense'),
  'catcare': () => import('../games/Catcare/Catcare'),
  'catstory': () => import('../games/Catstory/Catstory'),
  'charades': () => import('../games/Charades/Charades'),
  'checkers': () => import('../games/Checkers/Checkers'),
  'chefmaster': () => import('../games/Chefmaster/Chefmaster'),
  'chess': () => import('../games/Chess/Chess'),
  'chessai': () => import('../games/Chessai/Chessai'),
  'chinesechessai': () => import('../games/Chinesechessai/Chinesechessai'),
  'chordprogression': () => import('../games/Chordprogression/Chordprogression'),
  'christmasgift': () => import('../games/Christmasgift/Christmasgift'),
  'circuitconnect': () => import('../games/Circuitconnect/Circuitconnect'),
  'citybuilder': () => import('../games/Citybuilder/Citybuilder'),
  'cityparkour': () => import('../games/CityParkour/CityParkour'),
  'clickermoney': () => import('../games/ClickerMoney/ClickerMoney'),
  'cliffrunner': () => import('../games/CliffRunner/CliffRunner'),
  'codeart': () => import('../games/CodeArt/CodeArt'),
  'coffeelatte': () => import('../games/Coffeelatte/Coffeelatte'),
  'coffeeshop': () => import('../games/Coffeeshop/Coffeeshop'),
  'colorblind': () => import('../games/Colorblind/Colorblind'),
  'colordetect': () => import('../games/ColorDetect/ColorDetect'),
  'coloringbook': () => import('../games/ColoringBook/ColoringBook'),
  'colormatch': () => import('../games/ColorMatch/ColorMatch'),
  'colorreaction': () => import('../games/Colorreaction/Colorreaction'),
  'companymanager': () => import('../games/Companymanager/Companymanager'),
  'concentration': () => import('../games/Concentration/Concentration'),
  'cookiebakery': () => import('../games/CookieBakery/CookieBakery'),
  'cookiematch': () => import('../games/CookieMatch/CookieMatch'),
  'cookingmaster': () => import('../games/CookingMaster/CookingMaster'),
  'coopadventure': () => import('../games/Coopadventure/Coopadventure'),
  'coopbounce': () => import('../games/CoopBounce/CoopBounce'),
  'coopbreakout': () => import('../games/CoopBreakout/CoopBreakout'),
  'coopfruitcatch': () => import('../games/CoopFruitCatch/CoopFruitCatch'),
  'coopmaze': () => import('../games/CoopMaze/CoopMaze'),
  'cooprun': () => import('../games/CoopRun/CoopRun'),
  'coopshooting': () => import('../games/Coopshooting/Coopshooting'),
  'coopskiing': () => import('../games/Coopskiing/Coopskiing'),
  'coopsokoban': () => import('../games/CoopSokoban/CoopSokoban'),
  'cooptetris': () => import('../games/Cooptetris/Cooptetris'),
  'crashlab': () => import('../games/CrashLab/CrashLab'),
  'crosscode': () => import('../games/CrossCode/CrossCode'),
  'crossword': () => import('../games/Crossword/Crossword'),
  'cutrope': () => import('../games/CutRope/CutRope'),
  'cyberpunk': () => import('../games/Cyberpunk/Cyberpunk'),
  'dancebattle': () => import('../games/Dancebattle/Dancebattle'),
  'dancingline': () => import('../games/DancingLine/DancingLine'),
  'database': () => import('../games/Database/Database'),
  'deliveryman': () => import('../games/Deliveryman/Deliveryman'),
  'desertruins': () => import('../games/Desertruins/Desertruins'),
  'desertsurvival': () => import('../games/Desertsurvival/Desertsurvival'),
  'desertwar': () => import('../games/DesertWar/DesertWar'),
  'detectiveriddle': () => import('../games/Detectiveriddle/Detectiveriddle'),
  'detectivestory': () => import('../games/Detectivestory/Detectivestory'),
  'detectivetext': () => import('../games/DetectiveText/DetectiveText'),
  'diep': () => import('../games/Diep/Diep'),
  'dinoevolution': () => import('../games/DinoEvolution/DinoEvolution'),
  'djbattle': () => import('../games/DJBattle/DJBattle'),
  'djmixer': () => import('../games/DJMixer/DJMixer'),
  'doctor': () => import('../games/Doctor/Doctor'),
  'dogcare': () => import('../games/Dogcare/Dogcare'),
  'dogfight': () => import('../games/Dogfight/Dogfight'),
  'dogstory': () => import('../games/Dogstory/Dogstory'),
  'dogtrainer': () => import('../games/Dogtrainer/Dogtrainer'),
  'doodlejump': () => import('../games/DoodleJump/DoodleJump'),
  'dotsandboxes': () => import('../games/Dotsandboxes/Dotsandboxes'),
  'doudizhu': () => import('../games/DouDiZhu/DouDiZhu'),
  'dragonadventure': () => import('../games/Dragonadventure/Dragonadventure'),
  'dragonboat': () => import('../games/Dragonboat/Dragonboat'),
  'dragoncare': () => import('../games/Dragoncare/Dragoncare'),
  'drawguess': () => import('../games/DrawGuess/DrawGuess'),
  'drawguess2': () => import('../games/DrawGuess2/DrawGuess2'),
  'drawguesspro': () => import('../games/Drawguesspro/Drawguesspro'),
  'drawingboard': () => import('../games/Drawingboard/Drawingboard'),
  'driftio': () => import('../games/DriftIO/DriftIO'),
  'drivingschool': () => import('../games/Drivingschool/Drivingschool'),
  'drummachine': () => import('../games/Drummachine/Drummachine'),
  'drunkdice': () => import('../games/Drunkdice/Drunkdice'),
  'duckhunt': () => import('../games/Duckhunt/Duckhunt'),
  'dungeonescape': () => import('../games/Dungeonescape/Dungeonescape'),
  'dungeonidle': () => import('../games/DungeonIdle/DungeonIdle'),
  'egyptianroom': () => import('../games/Egyptianroom/Egyptianroom'),
  'eightballpool': () => import('../games/EightBallPool/EightBallPool'),
  'electronicmusic': () => import('../games/Electronicmusic/Electronicmusic'),
  'elementaltd': () => import('../games/Elementaltd/Elementaltd'),
  'embroidery': () => import('../games/Embroidery/Embroidery'),
  'emojimaker': () => import('../games/EmojiMaker/EmojiMaker'),
  'enhancedbreakout': () => import('../games/EnhancedBreakout/EnhancedBreakout'),
  'equations': () => import('../games/Equations/Equations'),
  'factorytycoon': () => import('../games/FactoryTycoon/FactoryTycoon'),
  'familysimulator': () => import('../games/Familysimulator/Familysimulator'),
  'fantasy': () => import('../games/Fantasy/Fantasy'),
  'farmbuild': () => import('../games/Farmbuild/Farmbuild'),
  'finddiff': () => import('../games/FindDiff/FindDiff'),
  'finddifferencepro': () => import('../games/Finddifferencepro/Finddifferencepro'),
  'firefighter': () => import('../games/Firefighter/Firefighter'),
  'fireice': () => import('../games/FireIce/FireIce'),
  'fishtank': () => import('../games/FishTank/FishTank'),
  'flaktower': () => import('../games/FlakTower/FlakTower'),
  'flappybird': () => import('../games/FlappyBird/FlappyBird'),
  'flashclick': () => import('../games/Flashclick/Flashclick'),
  'flying3d': () => import('../games/Flying3d/Flying3d'),
  'foodfight': () => import('../games/Foodfight/Foodfight'),
  'forestadventure': () => import('../games/ForestAdventure/ForestAdventureGame'),
  'fractions': () => import('../games/Fractions/Fractions'),
  'friendquiz': () => import('../games/Friendquiz/Friendquiz'),
  'frogger': () => import('../games/Frogger/Frogger'),
  'fruitmatch': () => import('../games/Fruitmatch/Fruitmatch'),
  'fruitninja': () => import('../games/FruitNinja/FruitNinja'),
  'funnychallenge': () => import('../games/Funnychallenge/Funnychallenge'),
  'funnychallenges': () => import('../games/Funnychallenges/Funnychallenges'),
  'fusion2048': () => import('../games/Fusion2048/Fusion2048'),
  'galaga': () => import('../games/Galaga/Galaga'),
  'gamedev': () => import('../games/Gamedev/Gamedev'),
  'gardengarden': () => import('../games/GardenGarden/GardenGarden'),
  'gemblast': () => import('../games/GemBlast/GemBlast'),
  'geneedit': () => import('../games/Geneedit/Geneedit'),
  'geographypuzzle': () => import('../games/Geographypuzzle/Geographypuzzle'),
  'geometry': () => import('../games/Geometry/Geometry'),
  'geometrywars': () => import('../games/GeometryWars/GeometryWars'),
  'germanwhistle': () => import('../games/GermanWhistle/GermanWhistle'),
  'gifmaker': () => import('../games/GifMaker/GifMaker'),
  'gobang': () => import('../games/Gobang/Gobang'),
  'gobangai': () => import('../games/Gobangai/Gobangai'),
  'goldminer': () => import('../games/GoldMiner/GoldMiner'),
  'golf': () => import('../games/Golf/Golf'),
  'go': () => import('../games/Go/Go'),
  'go': () => import('../games/Go/Go'),
  'gomoku': () => import('../games/Gomoku/Gomoku'),
  'grammar': () => import('../games/Grammar/Grammar'),
  'guitarsim': () => import('../games/Guitarsim/Guitarsim'),
  'halloween': () => import('../games/Halloween/Halloween'),
  'hangman': () => import('../games/Hangman/Hangman'),
  'happyfarm': () => import('../games/HappyFarm/HappyFarm'),
  'hearts': () => import('../games/Hearts/Hearts'),
  'helicombat': () => import('../games/HeliCombat/HeliCombat'),
  'helicopter': () => import('../games/Helicopter/Helicopter'),
  'helicopterescape': () => import('../games/HelicopterEscape/HelicopterEscapeGame'),
  'hexgl': () => import('../games/HexGL/HexGL'),
  'hiddenpicture': () => import('../games/Hiddenpicture/Hiddenpicture'),
  'historytime': () => import('../games/Historytime/Historytime'),
  'holidayjigsaw': () => import('../games/Holidayjigsaw/Holidayjigsaw'),
  'hopchess': () => import('../games/HopChess/HopChess'),
  'horror': () => import('../games/Horror/Horror'),
  'horseracing': () => import('../games/Horseracing/Horseracing'),
  'hospitalmanage': () => import('../games/HospitalManage/HospitalManage'),
  'hospitalsimulator': () => import('../games/Hospitalsimulator/Hospitalsimulator'),
  'hotelempire': () => import('../games/HotelEmpire/HotelEmpire'),
  'housebuilder': () => import('../games/Housebuilder/Housebuilder'),
  'huarongdao': () => import('../games/HuarongDao/HuarongDao'),
  'humanaiteam': () => import('../games/Humanaiteam/Humanaiteam'),
  'iceagedefense': () => import('../games/IceAgeDefense/IceAgeDefense'),
  'iceblast': () => import('../games/Iceblast/Iceblast'),
  'icecreammaker': () => import('../games/Icecreammaker/Icecreammaker'),
  'icehockey': () => import('../games/IceHockey/IceHockey'),
  'icerun': () => import('../games/IceRun/IceRun'),
  'idiomchain': () => import('../games/IdiomChain/IdiomChain'),
  'idiomchainpro': () => import('../games/Idiomchainpro/Idiomchainpro'),
  'idlebreeding': () => import('../games/Idlebreeding/Idlebreeding'),
  'idlefarm': () => import('../games/IdleFarm/IdleFarm'),
  'idlefishing': () => import('../games/Idlefishing/Idlefishing'),
  'idleforest': () => import('../games/Idleforest/Idleforest'),
  'idleminer': () => import('../games/IdleMiner/IdleMiner'),
  'idlemining2': () => import('../games/Idlemining2/Idlemining2'),
  'idleracing': () => import('../games/IdleRacing/IdleRacing'),
  'idlespacestation': () => import('../games/Idlespacestation/Idlespacestation'),
  'illusionart': () => import('../games/Illusionart/Illusionart'),
  'impossibleobjects': () => import('../games/Impossibleobjects/Impossibleobjects'),
  'industrialtycoon': () => import('../games/Industrialtycoon/Industrialtycoon'),
  'intchess': () => import('../games/InternationalChess/InternationalChess'),
  'interactivemovie': () => import('../games/Interactivemovie/Interactivemovie'),
  'islandsurvival': () => import('../games/IslandSurvival/IslandSurvivalGame'),
  'jetupgrade': () => import('../games/JetUpgrade/JetUpgrade'),
  'jewelmatch': () => import('../games/Jewelmatch/Jewelmatch'),
  'jewelry': () => import('../games/Jewelry/Jewelry'),
  'juicebar': () => import('../games/Juicebar/Juicebar'),
  'junglesurvival': () => import('../games/Junglesurvival/Junglesurvival'),
  'karatechamp': () => import('../games/KarateChamp/KarateChamp'),
  'kingdomrush': () => import('../games/Kingdomrush/Kingdomrush'),
  'klotski': () => import('../games/Klotski/Klotski'),
  'knitting': () => import('../games/Knitting/Knitting'),
  'knowledgequiz': () => import('../games/Knowledgequiz/Knowledgequiz'),
  'kungfumaster': () => import('../games/Kungfumaster/Kungfumaster'),
  'laborday': () => import('../games/Laborday/Laborday'),
  'lantern': () => import('../games/Lantern/Lantern'),
  'laserdefense': () => import('../games/LaserDefense/LaserDefense'),
  'lavarun': () => import('../games/LavaRun/LavaRun'),
  'leather': () => import('../games/Leather/Leather'),
  'leftrightchoice': () => import('../games/Leftrightchoice/Leftrightchoice'),
  'libraryescape': () => import('../games/Libraryescape/Libraryescape'),
  'lightsout': () => import('../games/Lightsout/Lightsout'),
  'limbo': () => import('../games/Limbo/Limbo'),
  'linklink': () => import('../games/LinkLink/LinkLink'),
  'listening': () => import('../games/Listening/Listening'),
  'logicmath': () => import('../games/Logicmath/Logicmath'),
  'logicprogram': () => import('../games/Logicprogram/Logicprogram'),
  'logisticsprogram': () => import('../games/Logisticsprogram/Logisticsprogram'),
  'lovestory': () => import('../games/LoveStory/LoveStory'),
  'ludo': () => import('../games/Ludo/Ludo'),
  'ludo2': () => import('../games/Ludo2/Ludo2'),
  'magicacademy': () => import('../games/Magicacademy/Magicacademy'),
  'magicschool': () => import('../games/Magicschool/Magicschool'),
  'magictower': () => import('../games/MagicTower/MagicTower'),
  'mahjong': () => import('../games/Mahjong/Mahjong'),
  'marblematch': () => import('../games/Marblematch/Marblematch'),
  'marblemaze': () => import('../games/MarbleMaze/MarbleMaze'),
  'mathmaze': () => import('../games/Mathmaze/Mathmaze'),
  'mathquiz': () => import('../games/Mathquiz/Mathquiz'),
  'maze3d': () => import('../games/Maze3d/Maze3d'),
  'mazechase': () => import('../games/Mazechase/Mazechase'),
  'mazepuzzle': () => import('../games/Mazepuzzle/Mazepuzzle'),
  'meditation': () => import('../games/Meditation/Meditation'),
  'melodysynth': () => import('../games/Melodysynth/Melodysynth'),
  'memecreator': () => import('../games/MemeCreator/MemeCreator'),
  'memorymatch': () => import('../games/MemoryMatch/MemoryMatch'),
  'memorytraining': () => import('../games/Memorytraining/Memorytraining'),
  'microbelab': () => import('../games/Microbelab/Microbelab'),
  'midautumn': () => import('../games/Midautumn/Midautumn'),
  'militarychess': () => import('../games/MilitaryChess/MilitaryChess'),
  'minesweeper': () => import('../games/Minesweeper/Minesweeper'),
  'mirrorroom': () => import('../games/Mirrorroom/Mirrorroom'),
  'missilecommand': () => import('../games/MissileCommand/MissileCommand'),
  'monopoly': () => import('../games/Monopoly/Monopoly'),
  'monopoly2': () => import('../games/Monopoly2/Monopoly2'),
  'mope': () => import('../games/Mope/Mope'),
  'morningroutine': () => import('../games/Morningroutine/Morningroutine'),
  'mortalcombat': () => import('../games/Mortalcombat/Mortalcombat'),
  'motionaftereffect': () => import('../games/Motionaftereffect/Motionaftereffect'),
  'mountainclimber': () => import('../games/MountainClimber/MountainClimberGame'),
  'multiplayerarchery': () => import('../games/Multiplayerarchery/Multiplayerarchery'),
  'multiplayerracing': () => import('../games/Multiplayerracing/Multiplayerracing'),
  'multiplayershooting': () => import('../games/Multiplayershooting/Multiplayershooting'),
  'multiplayersoccer': () => import('../games/Multiplayersoccer/Multiplayersoccer'),
  'musicalchairs': () => import('../games/Musicalchairs/Musicalchairs'),
  'musicfighter': () => import('../games/MusicFighter/MusicFighter'),
  'musichero': () => import('../games/MusicHero/MusicHero'),
  'musicrelax': () => import('../games/Musicrelax/Musicrelax'),
  'musicstudio': () => import('../games/Musicstudio/Musicstudio'),
  'mystery': () => import('../games/Mystery/Mystery'),
  'nanotech': () => import('../games/Nanotech/Nanotech'),
  'nationalday': () => import('../games/Nationalday/Nationalday'),
  'negotiation': () => import('../games/Negotiation/Negotiation'),
  'neonparkour': () => import('../games/Neonparkour/Neonparkour'),
  'neverhaveiever': () => import('../games/Neverhaveiever/Neverhaveiever'),
  'nineball': () => import('../games/NineBall/NineBall'),
  'ninjaparkour': () => import('../games/Ninjaparkour/Ninjaparkour'),
  'noodlechef': () => import('../games/Noodlechef/Noodlechef'),
  'numberkeys': () => import('../games/Numberkeys/Numberkeys'),
  'numbermatch': () => import('../games/Numbermatch/Numbermatch'),
  'numberpuzzle': () => import('../games/NumberPuzzle/NumberPuzzle'),
  'numberslide': () => import('../games/NumberSlide/NumberSlide'),
  'oceanexplorer': () => import('../games/Oceanexplorer/Oceanexplorer'),
  'oceanworld': () => import('../games/Oceanworld/Oceanworld'),
  'oiltycoon': () => import('../games/OilTycoon/OilTycoon'),
  'onestroke': () => import('../games/OneStroke/OneStroke'),
  'onevone': () => import('../games/OneVOne/OneVOne'),
  'opticalillusion': () => import('../games/Opticalillusion/Opticalillusion'),
  'origami': () => import('../games/Origami/Origami'),
  'othello': () => import('../games/Othello/Othello'),
  'pacman': () => import('../games/Pacman/Pacman'),
  'parkour3d': () => import('../games/Parkour3d/Parkour3d'),
  'partychat': () => import('../games/Partychat/Partychat'),
  'partygames': () => import('../games/Partygames/Partygames'),
  'partygames2': () => import('../games/Partygames2/Partygames2'),
  'penaltykick': () => import('../games/PenaltyKick/PenaltyKickGame'),
  'periodictable': () => import('../games/Periodictable/Periodictable'),
  'physicslab': () => import('../games/Physicslab/Physicslab'),
  'pianosim': () => import('../games/Pianosim/Pianosim'),
  'pianotiles': () => import('../games/PianoTiles/PianoTiles'),
  'pilot': () => import('../games/Pilot/Pilot'),
  'pinball': () => import('../games/Pinball/Pinball'),
  'pinball3d': () => import('../games/Pinball3d/Pinball3d'),
  'pinballduo': () => import('../games/PinballDuo/PinballDuo'),
  'pinballmaster': () => import('../games/PinballMaster/PinballMaster'),
  'pinballphysics': () => import('../games/PinballPhysics/PinballPhysics'),
  'pingpong': () => import('../games/PingPong/PingPong'),
  'pipeconnect': () => import('../games/PipeConnect/PipeConnect'),
  'pixeladventure': () => import('../games/Pixeladventure/Pixeladventure'),
  'pixelart': () => import('../games/Pixelart/Pixelart'),
  'pixelbattle': () => import('../games/Pixelbattle/Pixelbattle'),
  'pixelcanvas': () => import('../games/PixelCanvas/PixelCanvas'),
  'pixelcity': () => import('../games/Pixelcity/Pixelcity'),
  'pixelfighter': () => import('../games/PixelFighter/PixelFighter'),
  'pixelmusic': () => import('../games/Pixelmusic/Pixelmusic'),
  'pixelplatformer': () => import('../games/Pixelplatformer/Pixelplatformer'),
  'pixelrpg': () => import('../games/Pixelrpg/Pixelrpg'),
  'pixelrpg2': () => import('../games/Pixelrpg2/Pixelrpg2'),
  'pixelshooter': () => import('../games/Pixelshooter/Pixelshooter'),
  'pixelsurvival': () => import('../games/Pixelsurvival/Pixelsurvival'),
  'pizzamaker': () => import('../games/Pizzamaker/Pizzamaker'),
  'plantcare': () => import('../games/Plantcare/Plantcare'),
  'plantgrowth': () => import('../games/Plantgrowth/Plantgrowth'),
  'plantswar': () => import('../games/Plantswar/Plantswar'),
  'pokemon': () => import('../games/PokeMon/PokeMon'),
  'policeduty': () => import('../games/Policeduty/Policeduty'),
  'pong': () => import('../games/Pong/Pong'),
  'pool3d': () => import('../games/Pool3d/Pool3d'),
  'pottery': () => import('../games/Pottery/Pottery'),
  'prisonbreak': () => import('../games/Prisonbreak/Prisonbreak'),
  'pvz': () => import('../games/PlantVsZombie/PlantVsZombie'),
  'python': () => import('../games/Python/Python'),
  'quantum': () => import('../games/Quantum/Quantum'),
  'quickmemory': () => import('../games/QuickMemory/QuickMemory'),
  'quickreflex': () => import('../games/QuickReflex/QuickReflex'),
  'quizrelay': () => import('../games/QuizRelay/QuizRelay'),
  'racing3d': () => import('../games/Racing3d/Racing3d'),
  'racingcar': () => import('../games/Racingcar/Racingcar'),
  'raftsurvival': () => import('../games/Raftsurvival/Raftsurvival'),
  'raidenenhanced': () => import('../games/RaidenEnhanced/RaidenEnhanced'),
  'randommaze': () => import('../games/Randommaze/Randommaze'),
  'reading': () => import('../games/Reading/Reading'),
  'readingtest': () => import('../games/Readingtest/Readingtest'),
  'restaurant': () => import('../games/Restaurant/Restaurant'),
  'restauranttycoon': () => import('../games/RestaurantTycoon/RestaurantTycoon'),
  'reversi': () => import('../games/Reversi/Reversi'),
  'rhythmmaster': () => import('../games/RhythmMaster/RhythmMaster'),
  'rhythmtap': () => import('../games/RhythmTap/RhythmTap'),
  'riddleguess': () => import('../games/RiddleGuess/RiddleGuess'),
  'ringtoss': () => import('../games/RingToss/RingToss'),
  'robotarena': () => import('../games/Robotarena/Robotarena'),
  'robotlab': () => import('../games/Robotlab/Robotlab'),
  'robotprogram': () => import('../games/Robotprogram/Robotprogram'),
  'rocketlaunch': () => import('../games/Rocketlaunch/Rocketlaunch'),
  'rollercoaster': () => import('../games/Rollercoaster/Rollercoaster'),
  'romance': () => import('../games/Romance/Romance'),
  'roomescape1': () => import('../games/Roomescape1/Roomescape1'),
  'rpgadventure': () => import('../games/Rpgadventure/Rpgadventure'),
  'sakuraparkour': () => import('../games/Sakuraparkour/Sakuraparkour'),
  'samuraislash': () => import('../games/SamuraiSlash/SamuraiSlash'),
  'sandart': () => import('../games/SandArt/SandArt'),
  'sandwichmaker': () => import('../games/Sandwichmaker/Sandwichmaker'),
  'schoolprincipal': () => import('../games/Schoolprincipal/Schoolprincipal'),
  'sciencelab': () => import('../games/Sciencelab/Sciencelab'),
  'sciencequiz': () => import('../games/Sciencequiz/Sciencequiz'),
  'scifi': () => import('../games/Scifi/Scifi'),
  'scifiadventure': () => import('../games/Scifiadventure/Scifiadventure'),
  'scratch': () => import('../games/Scratch/Scratch'),
  'sequencer': () => import('../games/Sequencer/Sequencer'),
  'shopmaster': () => import('../games/ShopMaster/ShopMaster'),
  'simpledraw': () => import('../games/SimpleDraw/SimpleDraw'),
  'skateboarding': () => import('../games/Skateboarding/Skateboarding'),
  'sketchout': () => import('../games/Sketchout/Sketchout'),
  'skiing': () => import('../games/Skiing/Skiing'),
  'slidingpuzzle': () => import('../games/Slidingpuzzle/Slidingpuzzle'),
  'slither': () => import('../games/Slither/Slither'),
  'snake': () => import('../games/Snake/Snake'),
  'snakebattle': () => import('../games/Snakebattle/Snakebattle'),
  'snakeduo': () => import('../games/SnakeDuo/SnakeDuo'),
  'snakeio': () => import('../games/SnakeIO/SnakeIO'),
  'snakeremake': () => import('../games/Snakeremake/Snakeremake'),
  'snooker': () => import('../games/Snooker/Snooker'),
  'snowparkour': () => import('../games/Snowparkour/Snowparkour'),
  'soapmaking': () => import('../games/Soapmaking/Soapmaking'),
  'sokoban': () => import('../games/Sokoban/Sokoban'),
  'solitaire': () => import('../games/Solitaire/Solitaire'),
  'soupchef': () => import('../games/Soupchef/Soupchef'),
  'spacebuild': () => import('../games/Spacebuild/Spacebuild'),
  'spacebullet': () => import('../games/SpaceBullet/SpaceBullet'),
  'spacecarrier': () => import('../games/SpaceCarrier/SpaceCarrier'),
  'spaceescape': () => import('../games/SpaceEscape/SpaceEscape'),
  'spaceexplore': () => import('../games/Spaceexplore/Spaceexplore'),
  'spaceexplorer': () => import('../games/Spaceexplorer/Spaceexplorer'),
  'spaceidle': () => import('../games/SpaceIdle/SpaceIdle'),
  'spaceinvaders': () => import('../games/Spaceinvaders/Spaceinvaders'),
  'spacepirate': () => import('../games/SpacePirate/SpacePirate'),
  'spaceshipescape': () => import('../games/Spaceshipescape/Spaceshipescape'),
  'spaceshooter': () => import('../games/SpaceShooter/SpaceShooter'),
  'spacestation': () => import('../games/Spacestation/Spacestation'),
  'spacetrader': () => import('../games/SpaceTrader/SpaceTrader'),
  'spades': () => import('../games/Spades/Spades'),
  'speaking': () => import('../games/Speaking/Speaking'),
  'speedescape': () => import('../games/SpeedEscape/SpeedEscape'),
  'speedmath': () => import('../games/Speedmath/Speedmath'),
  'springfestival': () => import('../games/Springfestival/Springfestival'),
  'spygame': () => import('../games/SpyGame/SpyGame'),
  'squadron': () => import('../games/Squadron/Squadron'),
  'starfighter': () => import('../games/StarFighter/StarFighter'),
  'starve': () => import('../games/Starve/Starve'),
  'stereogram': () => import('../games/Stereogram/Stereogram'),
  'stickmanhook': () => import('../games/StickmanHook/StickmanHook'),
  'storychoice': () => import('../games/StoryChoice/StoryChoice'),
  'storychoicenew': () => import('../games/Storychoicenew/Storychoicenew'),
  'streetfighter': () => import('../games/Streetfighter/Streetfighter'),
  'subway': () => import('../games/Subway/Subway'),
  'subway2': () => import('../games/Subway2/Subway2'),
  'sudoku': () => import('../games/Sudoku/Sudoku'),
  'sudokuvariants': () => import('../games/Sudokuvariants/Sudokuvariants'),
  'sumowrestle': () => import('../games/Sumowrestle/Sumowrestle'),
  'surfing': () => import('../games/Surfing/Surfing'),
  'surfing3d': () => import('../games/Surfing3d/Surfing3d'),
  'sushimaker': () => import('../games/Sushimaker/Sushimaker'),
  'swordio': () => import('../games/SwordIO/SwordIO'),
  'tangram': () => import('../games/Tangram/Tangram'),
  'tankbattle': () => import('../games/TankBattle/TankBattle'),
  'taxidriver': () => import('../games/Taxidriver/Taxidriver'),
  'teacher': () => import('../games/Teacher/Teacher'),
  'tekken': () => import('../games/Tekken/Tekken'),
  'templeescape': () => import('../games/Templeescape/Templeescape'),
  'templerun': () => import('../games/TempleRun/TempleRun'),
  'territoryio': () => import('../games/TerritoryIO/TerritoryIO'),
  'tetris': () => import('../games/Tetris/Tetris'),
  'tetris3d': () => import('../games/Tetris3d/Tetris3d'),
  'tetris99': () => import('../games/Tetris99/Tetris99'),
  'tetrisbattle': () => import('../games/TetrisBattle/TetrisBattle'),
  'texaspoker': () => import('../games/TexasPoker/TexasPoker'),
  'textdungeon': () => import('../games/TextDungeon/TextDungeon'),
  'threekingdoms': () => import('../games/ThreeKingdoms/ThreeKingdoms'),
  'thunder': () => import('../games/Thunder/Thunder'),
  'tictactoebattle': () => import('../games/Tictactoebattle/Tictactoebattle'),
  'tictactoemaster': () => import('../games/Tictactoemaster/Tictactoemaster'),
  'timemachine': () => import('../games/Timemachine/Timemachine'),
  'timestable': () => import('../games/Timestable/Timestable'),
  'timezone': () => import('../games/Timezone/Timezone'),
  'tower3d': () => import('../games/Tower3d/Tower3d'),
  'towerdefense': () => import('../games/TowerDefense/TowerDefense'),
  'tracelight': () => import('../games/TraceLight/TraceLight'),
  'trainconductor': () => import('../games/Trainconductor/Trainconductor'),
  'traindriver': () => import('../games/Traindriver/Traindriver'),
  'translatechallenge': () => import('../games/Translatechallenge/Translatechallenge'),
  'triviaquiz': () => import('../games/Triviaquiz/Triviaquiz'),
  'truckdriver': () => import('../games/Truckdriver/Truckdriver'),
  'truthdare': () => import('../games/TruthDare/TruthDare'),
  'twotruths': () => import('../games/Twotruths/Twotruths'),
  'typingadvance': () => import('../games/Typingadvance/Typingadvance'),
  'typingmaster': () => import('../games/TypingMaster/TypingMaster'),
  'typingmasterpro': () => import('../games/Typingmasterpro/Typingmasterpro'),
  'unblockme': () => import('../games/Unblockme/Unblockme'),
  'undersealab': () => import('../games/Undersealab/Undersealab'),
  'underwater': () => import('../games/Underwater/Underwater'),
  'unocard': () => import('../games/UnoCard/UnoCard'),
  'valentine': () => import('../games/Valentine/Valentine'),
  'vampirestory': () => import('../games/Vampirestory/Vampirestory'),
  'vet': () => import('../games/Vet/Vet'),
  'virtualpet': () => import('../games/VirtualPet/VirtualPet'),
  'visiontrack': () => import('../games/Visiontrack/Visiontrack'),
  'vocabulary': () => import('../games/Vocabulary/Vocabulary'),
  'vocoder': () => import('../games/Vocoder/Vocoder'),
  'vrgame': () => import('../games/Vrgame/Vrgame'),
  'waterphysics': () => import('../games/WaterPhysics/WaterPhysics'),
  'waterrun': () => import('../games/WaterRun/WaterRun'),
  'webdev': () => import('../games/Webdev/Webdev'),
  'werewolf': () => import('../games/Werewolf/Werewolf'),
  'whackamole': () => import('../games/WhackAMole/WhackAMole'),
  'wildsafari': () => import('../games/Wildsafari/Wildsafari'),
  'woodworking': () => import('../games/Woodworking/Woodworking'),
  'wordart': () => import('../games/Wordart/Wordart'),
  'wordcross': () => import('../games/Wordcross/Wordcross'),
  'wordmemory': () => import('../games/Wordmemory/Wordmemory'),
  'wordpuzzle': () => import('../games/Wordpuzzle/Wordpuzzle'),
  'wordscramble': () => import('../games/Wordscramble/Wordscramble'),
  'wordsearch': () => import('../games/WordSearch/WordSearch'),
  'wordspell': () => import('../games/WordSpell/WordSpell'),
  'wouldyourather': () => import('../games/Wouldyourather/Wouldyourather'),
  'wrestlemania': () => import('../games/WrestleMania/WrestleMania'),
  'writing': () => import('../games/Writing/Writing'),
  'ww2airwar': () => import('../games/WW2Airwar/WW2Airwar'),
  'ww2fighter': () => import('../games/WW2Fighter/WW2Fighter'),
  'zombiedefense': () => import('../games/Zombiedefense/Zombiedefense'),
  'zombieshooter': () => import('../games/ZombieShooter/ZombieShooter'),
  'zombiesurvival': () => import('../games/ZombieSurvival/ZombieSurvivalGame'),
  'zooescape': () => import('../games/Zooescape/Zooescape'),
  'zootycoon': () => import('../games/Zootycoon/Zootycoon'),
  'zuma': () => import('../games/Zuma/Zuma'),
  // 已有目录但此前未注册的游戏
  'beatmaster': () => import('../games/BeatMaster/BeatMaster'),
  'beatmetronome': () => import('../games/BeatMetronome/BeatMetronome'),
  'carrepair': () => import('../games/CarRepair/CarRepair'),
  'codebreak': () => import('../games/CodeBreak/CodeBreak'),
  'composebasic': () => import('../games/ComposeBasic/ComposeBasic'),
  'drumsimulator': () => import('../games/DrumSimulator/DrumSimulator'),
  'gamecenter': () => import('../games/GameCenter/GameCenter'),
  'guesssong': () => import('../games/GuessSong/GuessSong'),
  'housedesign': () => import('../games/HouseDesign/HouseDesign'),
  'idlespace': () => import('../games/IdleSpace/IdleSpace'),
  'intchessmini': () => import('../games/Intchess/Intchess'),
  'jigsawkids': () => import('../games/JigsawKids/JigsawKids'),
  'karaoke': () => import('../games/Karaoke/Karaoke'),
  'keyunlock': () => import('../games/KeyUnlock/KeyUnlock'),
  'kidscoloring': () => import('../games/KidsColoring/KidsColoring'),
  'mathkids': () => import('../games/MathKids/MathKids'),
  'mixmaster': () => import('../games/MixMaster/MixMaster'),
  'musicplayer': () => import('../games/MusicPlayer/MusicPlayer'),
  'patternslide': () => import('../games/PatternSlide/PatternSlide'),
  'petlink': () => import('../games/PetLink/PetLink'),
  'pvzbreakout': () => import('../games/Pvz/Pvz'),
  'roomescape': () => import('../games/RoomEscape/RoomEscape'),
  'sokobanplus': () => import('../games/SokobanPlus/SokobanPlus'),
  'starmatch': () => import('../games/StarMatch/StarMatch'),
  'subwaysurfers': () => import('../games/SubwaySurfers/SubwaySurfers'),
  'supermarket': () => import('../games/SuperMarket/SuperMarket'),
  'synthplay': () => import('../games/SynthPlay/SynthPlay'),
  'whitenoise': () => import('../games/WhiteNoise/WhiteNoise'),
  // 新增单文件游戏
  'typingspeed': () => import('../games/TypingSpeed/TypingSpeed'),
  'reactiontest': () => import('../games/ReactionTest/ReactionTest'),
  '2048merge': () => import('../games/Game2048Merge/Game2048Merge'),
  'minesweeperpro': () => import('../games/MinesweeperPro/MinesweeperPro'),
  'sudokupro': () => import('../games/SudokuPro/SudokuPro'),
};

function GamePage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [GameComponent, setGameComponent] = useState<React.ComponentType<any> | null>(null);
  const [playerName, setPlayerName] = usePlayerName();
  const [nameDraft, setNameDraft] = useState('');
  const [showBoard, setShowBoard] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [highScore, setHighScore] = useState(0);
  const [showSavePanel, setShowSavePanel] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const saveFileRef = useRef<HTMLInputElement>(null);
  const leaderboard = useGameLeaderboard(id || '');
  const displayName = playerName || DEFAULT_PLAYER_NAME;
  const game = GAMES_LIST.find(g => g.id === id);
  const dailyGame = useMemo(getDailyGame, []);
  const guide = useMemo(() => (game ? getGameGuide(game) : null), [game]);
  const isDaily = Boolean(game && dailyGame.id === game.id);

  const handleExit = () => {
    navigate('/');
  };

  const handleExportSave = () => {
    if (!id) return;
    const count = exportGameSave(id);
    setSaveMessage(count ? `已导出 ${count} 条数据` : '该游戏暂无可导出的存档');
  };

  const handleImportSave = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !id) return;
    try {
      const result = await importSaveArchive(file, id);
      setSaveMessage(`已导入 ${result.count} 条数据，重新进入游戏后生效`);
    } catch (error) {
      setSaveMessage(error instanceof Error ? error.message : '导入失败');
    }
  };

  useEffect(() => {
    if (!game) return;
    recordPlay(game.id);
    if (dailyGame.id === game.id) {
      markDailyPlayed(game.id);
    }
    setHighScore(getHighScore(game.id));
  }, [game, dailyGame.id]);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    
    const loadGame = async () => {
      if (gameImports[id]) {
        try {
          const module = await gameImports[id]();
          const Component = module.default;
          if (Component) {
            setGameComponent(() => Component);
          } else {
            setGameComponent(() => PlaceholderGame);
          }
        } catch (error) {
          console.warn(`Failed to load game ${id}, using placeholder:`, error);
          setGameComponent(() => PlaceholderGame);
        }
      } else {
        setGameComponent(() => PlaceholderGame);
      }
    };

    loadGame();
    
    const timer = setTimeout(() => {
      setLoading(false);
    }, 200);
    
    return () => clearTimeout(timer);
  }, [id]);

  if (!game) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <ParticleBg />
        <div className="relative z-10 text-center p-8">
          <div className="text-6xl mb-4">🔍</div>
          <h1 className="text-3xl font-bold mb-4" style={{ color: NEON_COLORS.neonPink }}>未找到游戏</h1>
          <motion.button 
            onClick={handleExit} 
            className="px-6 py-3 rounded-xl font-bold"
            style={{ 
              background: `linear-gradient(135deg, ${NEON_COLORS.neonCyan}, ${NEON_COLORS.neonPurple})`, 
              color: '#ffffff' 
            }}
            whileHover={{ scale: 1.05 }}
          >
            返回首页
          </motion.button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen relative overflow-hidden">
        <ParticleBg />
        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <motion.div 
              className="text-8xl mb-4"
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            >
              🎮
            </motion.div>
            <div className="text-2xl font-bold" style={{ color: NEON_COLORS.neonCyan }}>加载中...</div>
          </div>
        </div>
      </div>
    );
  }

  const ComponentToRender = GameComponent ?? PlaceholderGame;

  const gameProps = {
    gameId: game.id,
    gameName: game.name,
    category: game.category,
    onExit: handleExit,
    onScoreUpdate: (score: number) => {
      if (id) {
        localStorage.setItem(`game_score_${id}`, score.toString());
        recordGameSave(id, { lastScore: score });
      }
    },
    onGameOver: (finalScore: number) => {
      if (id) {
        const currentHighScore = parseInt(localStorage.getItem(`game_highscore_${id}`) || '0');
        if (finalScore > currentHighScore) {
          localStorage.setItem(`game_highscore_${id}`, finalScore.toString());
          setHighScore(finalScore);
        }
        updateDailyScore(id, Math.max(finalScore, currentHighScore));
        recordScore(id, finalScore);
        recordGameSave(id, {
          lastScore: finalScore,
          highScore: Math.max(finalScore, currentHighScore),
        });
      }
    },
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <ParticleBg />
      <div className="relative z-10">
        <ErrorBoundary fallback={<PlaceholderGame {...gameProps} />}>
          <ComponentToRender {...gameProps} />
        </ErrorBoundary>
      </div>

      {/* 排行榜浮层 */}
      <div className="fixed bottom-6 right-6 z-30 flex flex-col items-end gap-3">
        <AnimatePresence>
          {showBoard && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="rounded-2xl p-4 w-72 backdrop-blur-xl"
              style={{
                background: 'linear-gradient(145deg, rgba(26,26,46,0.95), rgba(15,15,26,0.98))',
                border: '1px solid rgba(255,255,255,0.12)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold">🏆 {game.name} 排行榜</span>
                <button className="opacity-60" onClick={() => setShowBoard(false)}>✕</button>
              </div>

              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>👤</span>
                <input
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && setPlayerName(nameDraft)}
                  placeholder={displayName}
                  maxLength={12}
                  className="flex-1 px-3 py-1.5 rounded-lg outline-none text-sm"
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    color: '#fff',
                    border: '1px solid rgba(255,255,255,0.15)',
                  }}
                />
                <button
                  onClick={() => setPlayerName(nameDraft)}
                  className="px-3 py-1.5 rounded-lg text-sm font-semibold"
                  style={{ background: NEON_COLORS.neonCyan, color: '#062b33' }}
                >
                  保存
                </button>
              </div>

              <ul className="space-y-1.5">
                {leaderboard.slice(0, 10).map((e, i) => {
                  const isMe = e.name === displayName;
                  return (
                    <li
                      key={`${e.name}-${i}`}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-sm"
                      style={{
                        background: isMe ? 'rgba(0,210,255,0.12)' : 'rgba(255,255,255,0.04)',
                        border: isMe ? '1px solid rgba(0,210,255,0.35)' : '1px solid transparent',
                      }}
                    >
                      <span className="w-6 text-center">
                        {i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}
                      </span>
                      <span className="flex-1 truncate">
                        {e.name}
                        {isMe && <span className="ml-1 text-xs" style={{ color: NEON_COLORS.neonCyan }}>我</span>}
                      </span>
                      <span className="font-bold" style={{ color: NEON_COLORS.neonPink }}>{e.score}</span>
                    </li>
                  );
                })}
                {leaderboard.length === 0 && (
                  <li className="text-sm opacity-50 py-2 text-center">暂无成绩，玩一局上榜吧</li>
                )}
              </ul>

              <button
                onClick={() => navigate(`/leaderboard?game=${game.id}`)}
                className="mt-3 w-full py-2 rounded-xl text-sm font-semibold"
                style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.85)' }}
              >
                查看完整排行榜
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showSavePanel && (
            <motion.div
              className="w-72 rounded-2xl p-4"
              style={{
                background: 'linear-gradient(145deg, rgba(26, 26, 46, 0.97), rgba(15, 15, 26, 0.98))',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                boxShadow: '0 12px 40px rgba(0, 0, 0, 0.55)',
              }}
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold" style={{ color: NEON_COLORS.gold }}>
                  💾 {game.name} 存档
                </span>
                <button
                  onClick={() => setShowSavePanel(false)}
                  className="text-xs px-2 py-1 rounded-lg"
                  style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.6)' }}
                >
                  关闭
                </button>
              </div>
              <p className="text-[11px] mb-3" style={{ color: 'rgba(255,255,255,0.45)' }}>
                进度与最高分保存在本地，可导出 JSON 备份。
              </p>
              <div className="flex flex-col gap-2">
                <button
                  onClick={handleExportSave}
                  className="px-3 py-2 rounded-xl text-xs font-bold"
                  style={{
                    background: `linear-gradient(135deg, ${NEON_COLORS.neonPurple}, ${NEON_COLORS.neonCyan})`,
                    color: '#fff',
                  }}
                >
                  导出本游戏存档
                </button>
                <button
                  onClick={() => saveFileRef.current?.click()}
                  className="px-3 py-2 rounded-xl text-xs font-bold"
                  style={{
                    background: 'rgba(255,255,255,0.07)',
                    color: 'rgba(255,255,255,0.8)',
                    border: '1px solid rgba(255,255,255,0.12)',
                  }}
                >
                  导入本游戏存档
                </button>
                <button
                  onClick={() => navigate('/settings')}
                  className="px-3 py-2 rounded-xl text-xs font-bold"
                  style={{ background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.5)' }}
                >
                  全部存档管理 →
                </button>
              </div>
              <input
                ref={saveFileRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportSave}
                className="hidden"
              />
              {saveMessage && (
                <div
                  className="mt-3 text-[11px] rounded-lg px-2.5 py-2"
                  style={{ background: 'rgba(0, 210, 255, 0.1)', color: NEON_COLORS.neonCyan }}
                >
                  {saveMessage}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          onClick={() => { setNameDraft(playerName); setShowBoard((v) => !v); }}
          className="px-4 py-3 rounded-full font-bold flex items-center gap-2"
          style={{
            background: 'linear-gradient(135deg, rgba(234,179,8,0.85), rgba(249,115,22,0.85))',
            color: '#fff',
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          🏆 {displayName}
        </motion.button>

        <motion.button
          onClick={() => setShowSavePanel(panel => !panel)}
          className="px-4 py-3 rounded-2xl font-bold text-sm"
          style={{
            background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.9), rgba(6, 182, 212, 0.9))',
            color: '#fff',
            boxShadow: '0 8px 28px rgba(168, 85, 247, 0.45)',
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          💾 存档
        </motion.button>
      </div>

      {isDaily && (
        <div
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 rounded-full text-xs font-bold"
          style={{
            background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.9), rgba(34, 197, 94, 0.9))',
            color: '#06121c',
            boxShadow: '0 0 24px rgba(6, 182, 212, 0.45)',
          }}
        >
          📅 今日挑战 · 最高分 {highScore}
        </div>
      )}

      <motion.button
        type="button"
        onClick={() => setShowGuide(true)}
        className="fixed left-4 bottom-4 z-50 px-4 py-2.5 rounded-2xl text-sm font-bold flex items-center gap-2"
        style={{
          background: 'rgba(15, 15, 26, 0.85)',
          border: '1px solid rgba(168, 85, 247, 0.45)',
          color: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
        }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
      >
        <span>ⓘ</span>
        <span>怎么玩</span>
      </motion.button>

      <AnimatePresence>
        {showGuide && guide && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            style={{ background: 'rgba(5, 5, 12, 0.72)', backdropFilter: 'blur(8px)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowGuide(false)}
          >
            <motion.div
              className="w-full max-w-lg rounded-3xl p-6 relative"
              style={{
                background: 'linear-gradient(145deg, rgba(30, 30, 54, 0.98), rgba(15, 15, 26, 0.98))',
                border: '1px solid rgba(168, 85, 247, 0.35)',
                boxShadow: '0 24px 64px rgba(0, 0, 0, 0.6)',
              }}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              onClick={event => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 mb-5">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{game.icon}</div>
                  <div>
                    <div className="text-xl font-black">{game.name}</div>
                    <div className="text-xs mt-0.5" style={{ color: 'rgba(255, 255, 255, 0.45)' }}>
                      {isDaily ? '今日挑战' : '玩法说明'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="关闭玩法说明"
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ background: 'rgba(255, 255, 255, 0.08)', color: 'rgba(255, 255, 255, 0.7)' }}
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="text-sm font-bold mb-1.5" style={{ color: NEON_COLORS.neonCyan }}>怎么玩</div>
                  <p className="text-sm leading-relaxed" style={{ color: 'rgba(255, 255, 255, 0.75)' }}>
                    {guide.howToPlay}
                  </p>
                </div>
                <div>
                  <div className="text-sm font-bold mb-1.5" style={{ color: NEON_COLORS.neonPink }}>高分技巧</div>
                  <p className="text-sm leading-relaxed" style={{ color: 'rgba(255, 255, 255, 0.75)' }}>
                    {guide.tips}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-6 w-full py-3 rounded-2xl font-bold text-sm"
                style={{
                  background: `linear-gradient(135deg, ${NEON_COLORS.neonCyan}, ${NEON_COLORS.neonPurple})`,
                  color: '#ffffff',
                }}
              >
                开始摸鱼
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default GamePage;
