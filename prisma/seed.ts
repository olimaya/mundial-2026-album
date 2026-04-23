import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

interface TeamInfo {
  name: string;
  code: string;
  confederation: string;
  confederationOrder: number;
  players: string[];
}

const teams: TeamInfo[] = [
  // CONCACAF (6)
  {
    name: 'Canada',
    code: 'CAN',
    confederation: 'CONCACAF',
    confederationOrder: 1,
    players: ['Borjan', 'Johnston', 'Cornelius', 'Laryea', 'Miller', 'Henry', 'Eustaquio', 'Osorio', 'Buchanan', 'Davies', 'Liam Fraser', 'Kone', 'Shome', 'Vitoria', 'David', 'Hoilett', 'Larin', 'Cavallini'],
  },
  {
    name: 'Mexico',
    code: 'MEX',
    confederation: 'CONCACAF',
    confederationOrder: 1,
    players: ['Ochoa', 'Talavera', 'Guillermo Ochoa', 'Sánchez', 'Montes', 'Vásquez', 'Gallardo', 'Herrera', 'Álvarez', 'Guardado', 'Pineda', 'Antuna', 'Lozano', 'Vega', 'Funes Mori', 'Jiménez', 'Martín', 'Chávez'],
  },
  {
    name: 'United States',
    code: 'USA',
    confederation: 'CONCACAF',
    confederationOrder: 1,
    players: ['Turner', 'Steffen', 'Zimmerman', 'Ream', 'Richards', 'Robinson', 'Carter-Vickers', 'Dest', 'McKennie', 'Adams', 'Musah', 'Pulisic', 'Reyna', 'Weah', 'Robinson', 'Aaronson', 'Sargent', 'Balogun', 'Ferreira'],
  },
  {
    name: 'Costa Rica',
    code: 'CRC',
    confederation: 'CONCACAF',
    confederationOrder: 1,
    players: ['Navas', 'Alvarado', 'Fuller', 'Calvo', 'Waston', 'Oviedo', 'Borges', 'Tejeda', 'Guzmán', 'Campbell', 'Bennette', 'Contreras', 'Venegas', 'Ruiz', 'Crawford', 'Hernández', 'Aguilar', 'Rojas'],
  },
  {
    name: 'Panama',
    code: 'PAN',
    confederation: 'CONCACAF',
    confederationOrder: 1,
    players: ['Mosquera', 'Penedo', 'Murillo', 'Cummings', 'Miller', 'Davis', 'Torres', 'Barcenas', 'Godoy', 'Cooper', 'Carrasquilla', 'Yokota', 'Rodríguez', 'Bryant', 'Fajardo', 'Ismael Díaz', 'Blackburn', 'Wing'],
  },
  {
    name: 'Jamaica',
    code: 'JAM',
    confederation: 'CONCACAF',
    confederationOrder: 1,
    players: ['Blake', 'Amir', 'Larry', 'Daniels', 'Watson', 'Lowe', 'Bell', 'Lambert', 'Brown', 'Lewin', 'Ricketts', ' Nicholson', 'Leon Bailey', 'Antonio', 'Gray', 'Mattocks', 'Reid', 'Marshall'],
  },
  // AFC (9)
  {
    name: 'Australia',
    code: 'AUS',
    confederation: 'AFC',
    confederationOrder: 2,
    players: ['Ryan', 'Redmayne', 'Degenek', 'Souttar', 'Rowles', 'Behich', 'Gretarsson', 'Mooy', 'Irvine', 'Hrustic', 'Leckie', 'Goodwin', 'McLaren', 'Duke', 'Borrello', 'Nabbout', 'Coombs', 'Mabil', 'Taggart'],
  },
  {
    name: 'Japan',
    code: 'JPN',
    confederation: 'AFC',
    confederationOrder: 2,
    players: ['Gonda', 'Schmidt', 'Tomiyasu', 'Itakura', 'Taniguchi', 'Yoshida', 'Maeda', 'Endo', 'Morita', 'Kamada', 'Kubo', 'Mitoma', 'Ito', 'Ueda', 'Furuhashi', 'Maekawa', 'Asano', 'Doan', 'Suzuki'],
  },
  {
    name: 'South Korea',
    code: 'KOR',
    confederation: 'AFC',
    confederationOrder: 2,
    players: ['Kim Seung-gyu', 'Cho Hyun-woo', 'Kim Young-gwon', 'Lee Young-pyo', 'Park Ji-su', 'Yuk', 'Jung Woo-young', 'Lee Kang-in', 'Hwang Hee-chan', 'Son Heung-min', 'Min-jae Kim', 'Lee Jae-sung', 'Moon-hwan', 'Jo Hyeon-woo', 'Hong Chul', 'Wi Jong-ho', 'Oh Se-hun', 'Cho Gue-sung', 'Yang Hyun-jun'],
  },
  {
    name: 'Iran',
    code: 'IRN',
    confederation: 'AFC',
    confederationOrder: 2,
    players: ['Beiranvand', 'Hosseini', 'Moharrami', 'Majid', 'Khalilzadeh', 'Pouraliganji', 'Hajsafi', 'Ebrahimi', 'Amiri', 'Jahanbakhsh', 'Taremi', 'Sardar', 'Ghoddos', 'Gholizadeh', 'Ansarifard', 'Nourollahi', 'Shojaei', 'Ghalehnoei', 'Rezaei'],
  },
  {
    name: 'Saudi Arabia',
    code: 'KSA',
    confederation: 'AFC',
    confederationOrder: 2,
    players: ['Al-Owais', 'Al-Yami', 'Al-Bulaihi', 'Al-Harbi', 'Al-Ghamdi', 'Al-Shahrani', 'Kanno', 'Al-Dawsari', 'Al-Faraj', 'Al-Malki', 'Al-Buraikan', 'Al-Shehri', 'Al-Muwallad', 'Al-Qahtani', 'Al-Hamdan', 'Al-Najei', 'Al-Hassan', 'Al-Ghannam', 'Al-Otaibi'],
  },
  {
    name: 'Iraq',
    code: 'IRQ',
    confederation: 'AFC',
    confederationOrder: 2,
    players: ['Hameed', 'Fahad', 'Ali Adnan', 'Rebin Ghareeb', 'Dhayam', 'Al-Amiri', 'Atwan', 'Al-Qaisi', 'Basil', 'Al-Hamad', 'Yaser', 'Amin', 'Al-Zaedi', 'Al-Mulla', 'Saad Natiq', 'Kamal', 'Mohanad Ali', 'Hussein Ali', 'Zidane'],
  },
  {
    name: 'Qatar',
    code: 'QAT',
    confederation: 'AFC',
    confederationOrder: 2,
    players: ['Al Sheeb', 'Barsham', 'Pedro Correia', 'Khoukhi', 'Hassan Al-Haydos', 'Miguel', 'Boualem Khouki', 'Hatim', 'Afif', 'Almoez Ali', 'Akram Afif', 'Ali', 'Ismaeel', 'Madibo', 'Karim Boudiaf', 'Tarek Salman', 'Sultan', 'Nasser', 'Abdelaziz'],
  },
  {
    name: 'Jordan',
    code: 'JOR',
    confederation: 'AFC',
    confederationOrder: 2,
    players: ['Abu-Arisha', 'Al-Rawabdeh', 'Al-Tamari', 'Barakat', 'Hattab', 'Marzouq', 'Naber', 'Olwan', 'Al-Rashdan', 'Al-Bakhit', 'Abdallat', 'Al-Naimat', 'Mousa Al-Taamari', 'Yazan', 'Salah', 'Ihsan', 'Mohammad', 'Fadi', 'Ali'],
  },
  {
    name: 'Uzbekistan',
    code: 'UZB',
    confederation: 'AFC',
    confederationOrder: 2,
    players: ['Utkirov', 'Nematov', 'Ashurbekov', 'Saidov', 'Ergashev', 'Makhamadjonov', 'Kholmatov', 'Hamdamov', 'Kholdorov', 'Ostonov', 'Ulugbek', 'Shomurodov', 'Jaloliddin', 'Tursunov', 'Ganiev', 'Kayumov', 'Aliboev', 'Rustam', 'Mirahmedov'],
  },
  // CAF (9)
  {
    name: 'Morocco',
    code: 'MAR',
    confederation: 'CAF',
    confederationOrder: 3,
    players: ['Bounou', 'Tagnaouti', 'Achraf Hakimi', 'Mazraoui', 'Saïss', 'Aguerd', 'Amrabat', 'Ounahi', 'Ziyech', 'Boufal', 'En-Nesyri', 'Hakimi Zerouali', 'El Kaabi', 'Aboukhlal', 'Brahim Díaz', 'Tousni', 'Amraoui', 'Bentalha', 'Cheikhou Kouyaté'],
  },
  {
    name: 'Egypt',
    code: 'EGY',
    confederation: 'CAF',
    confederationOrder: 3,
    players: ['El Shenawy', 'Abou Gabal', 'Ahmed Hegazi', 'Ali Gabr', 'El Mohamady', 'Ayman Ashraf', 'Mohamed Elneny', 'Trezeguet', 'Abdalla El Said', 'Ramadan Sobhi', 'Mohamed Salah', 'Omar Marmoush', 'Hussein', 'El Shahat', 'Hamdi Fathi', 'Amr El-Sulaya', 'Kahraba', 'Mostafa Mohamed', 'Mahmoud'],
  },
  {
    name: 'Nigeria',
    code: 'NGA',
    confederation: 'CAF',
    confederationOrder: 3,
    players: ['Okoye', 'Uzoho', 'Ola Aina', 'Semi Ajayi', 'Balogun', 'Ekong', 'Ndidi', 'Iwobi', 'Odegbile', 'Chukwueze', 'Samuel Chukwueze', 'Moses Simon', 'Lookman', 'Osimhen', 'Awoniyi', 'Boniface', 'Dessers', 'Nwabili', 'Etebo'],
  },
  {
    name: 'Senegal',
    code: 'SEN',
    confederation: 'CAF',
    confederationOrder: 3,
    players: ['Mendy', 'Dieng', 'Koulibaly', 'Diallo', 'Sabaly', 'Cissé', 'Ndiaye', 'Gueye', 'Papa Gueye', 'Krépin Diatta', 'Sarr', 'Mané', 'Ismaila Sarr', 'Jackson', 'Dieng', 'Niasse', 'Papiss Cissé', 'Mbaye', 'Sarr'],
  },
  {
    name: 'Cameroon',
    code: 'CMR',
    confederation: 'CAF',
    confederationOrder: 3,
    players: ['Onana', 'Nkoulou', 'Mbaïssé', 'Tolo', 'Oyongo', 'Castelletto', 'Anguissa', 'Sankoh', 'Houssam', 'Song', 'Fai', 'Ekambi', 'Karl Toko', 'Aboubakar', 'Choupo-Moting', 'Mbeumo', 'Nkoudou', 'Bassa', 'Moumi'],
  },
  {
    name: 'Algeria',
    code: 'ALG',
    confederation: 'CAF',
    confederationOrder: 3,
    players: ['Mandea', 'Bennacer', 'Benrahma', 'Aït-Nouri', 'Bensebaini', 'Taleb', 'Boudiaf', 'Zeghba', 'Slimani', 'Ounas', 'Guedioura', 'Bellarabi', 'Feghouli', 'Ramírez', 'Khelifi', 'Ghilas', 'Demec', 'Belaili', 'Brahimi'],
  },
  {
    name: 'Tunisia',
    code: 'TUN',
    confederation: 'CAF',
    confederationOrder: 3,
    players: ['Bechir', 'Ben Mustapha', 'Maâloul', 'Dylan', 'Khalifa', 'Talbi', 'Skhiri', 'Sassi', 'Laidouni', 'Khenissi', 'Saidi', 'Msakni', 'Jebali', 'Khaoui', 'Slimane', 'Mejri', 'Hannachi', 'Abdelhamid', 'Bouazizi'],
  },
  {
    name: 'Ghana',
    code: 'GHA',
    confederation: 'CAF',
    confederationOrder: 3,
    players: ['Ati-Zigi', 'Wollacott', 'Amartey', 'Salisu', 'Aidoo', 'Lamptey', 'Partey', 'Thomas Partey', 'Sulemana', 'Kudus', 'Williams', 'Inaki Williams', 'Ayew', 'Jordan Ayew', 'Semenyo', 'Antwi', 'Paintsil', 'Bukari', 'Afena-Gyan'],
  },
  {
    name: "Côte d'Ivoire",
    code: 'CIV',
    confederation: 'CAF',
    confederationOrder: 3,
    players: ['Fofana', 'Badra', 'Kossounou', 'Tia', 'Bailly', 'Kone', 'Serge Aurier', 'Diarra', 'Fofana', 'Zaha', 'Pépé', 'Hallier', 'Gradel', 'Nicolas', 'Bamba', 'Dakonam', 'Kolo Muani', 'Christian Kouamé', 'Gervinho'],
  },
  // CONMEBOL (6)
  {
    name: 'Argentina',
    code: 'ARG',
    confederation: 'CONMEBOL',
    confederationOrder: 4,
    players: ['Martínez', 'Armani', 'Romero', 'Otamendi', 'Montiel', 'Molina', 'Tagliafico', 'De Paul', 'Enzo Fernández', 'Mac Allister', 'Álvarez', 'Lionel Messi', 'Ángel Di María', 'Lautaro Martínez', 'Julián Álvarez', 'Garnacho', 'Álvarez', 'Palacios', 'Paredes'],
  },
  {
    name: 'Brazil',
    code: 'BRA',
    confederation: 'CONMEBOL',
    confederationOrder: 4,
    players: ['Alisson', 'Ederson', 'Marquinhos', 'Thiago Silva', 'Bremer', 'Danilo', 'Militão', 'Casemiro', 'Bruno Guimarães', 'Paquetá', 'Rodrygo', 'Vinícius Jr', 'Neymar Jr', 'Richarlison', 'Raphinha', 'Endrick', 'Savinho', 'Martinelli', 'Igor Paixão'],
  },
  {
    name: 'Uruguay',
    code: 'URU',
    confederation: 'CONMEBOL',
    confederationOrder: 4,
    players: ['Rochet', 'Muslera', 'Jiménez', 'Giménez', 'Coates', 'Araújo', 'Ronald Araújo', 'Nández', 'Valverde', 'Bentancur', 'De Arrascaeta', 'Federico Valverde', 'Darwin Núñez', 'Cavani', 'Suárez', 'Peñaranda', 'Torres', 'Ugarte', 'Olivera'],
  },
  {
    name: 'Colombia',
    code: 'COL',
    confederation: 'CONMEBOL',
    confederationOrder: 4,
    players: ['Ospina', 'Vargas', 'Mojica', 'Mina', 'Luís Díaz', 'Cuadrado', 'Arias', 'Lerma', 'Barrios', 'James Rodríguez', 'Uribe', 'Cuadrado', 'Luis Muriel', 'Díaz', 'Borja', 'Santiago Arias', 'Lerma', 'Quiñones', 'Sinisterra'],
  },
  {
    name: 'Ecuador',
    code: 'ECU',
    confederation: 'CONMEBOL',
    confederationOrder: 4,
    players: ['Galíndez', 'Dominguez', 'Preciado', 'Arboleda', 'Hincapié', 'Piero Hincapié', 'Estupiñán', 'Gruezo', 'Méndez', 'Caicedo', 'Sarmiento', 'Valencia', 'Enner Valencia', 'Ibarra', 'Plata', 'Rodríguez', 'Alcívar', 'Ramírez', 'Ordoñez'],
  },
  {
    name: 'Paraguay',
    code: 'PAR',
    confederation: 'CONMEBOL',
    confederationOrder: 4,
    players: ['Silva', 'Fernández', 'Rojas', 'Omar Alderete', 'Balbuena', 'Gómez', 'Cáceres', 'Medina', 'Pérez', 'Villamayor', 'Almiron', 'Enciso', 'Sanabria', 'Ángel Cardozo', 'González', 'Romero', 'Spörle', 'Cabañas', 'Derlis González'],
  },
  // OFC (1)
  {
    name: 'New Zealand',
    code: 'NZL',
    confederation: 'OFC',
    confederationOrder: 5,
    players: ['Marinovic', 'Sail', 'Boxall', 'Perozich', 'Smith', 'Cacace', 'Tuiloma', 'Ingham', 'Bell', 'Gage', 'Barbarouses', 'Wood', 'Chris Wood', 'Kosta Barbarouses', 'Liberato Cacace', 'Roosa', 'Howe', 'Gillies', 'Stott'],
  },
  // UEFA (17)
  {
    name: 'France',
    code: 'FRA',
    confederation: 'UEFA',
    confederationOrder: 6,
    players: ['Maignan', 'Areola', 'Koundé', 'Saliba', 'Upamecano', 'Hernández', 'T. Hernández', 'Tchouaméni', 'Camavinga', 'Griezmann', 'Kanté', 'Dembélé', 'Mbappé', 'Giroud', 'Thuram', 'Coman', 'Kolo Muani', 'Olise'],
  },
  {
    name: 'England',
    code: 'ENG',
    confederation: 'UEFA',
    confederationOrder: 6,
    players: ['Pickford', 'Ramsdale', 'Walker', 'Stones', 'Maguire', 'Guehi', 'Shaw', 'Alexander-Arnold', 'Rice', 'Bellingham', 'Foden', 'Saka', 'Kane', 'Grealish', 'Sterling', 'Watkins', 'Toney', 'Palmer', 'Mainoo'],
  },
  {
    name: 'Spain',
    code: 'ESP',
    confederation: 'UEFA',
    confederationOrder: 6,
    players: ['Unai Simón', 'Raya', 'Carvajal', 'Nacho', 'Aymeric Laporte', 'Rodri', 'Pedri', 'Gavi', 'Sergio Busquets', 'Dani Olmo', 'Yamal', 'Lamine Yamal', 'Morata', 'Ferran Torres', 'Joselu', 'Nico Williams', 'Oyarzabal', 'Vivian', 'Grimaldo'],
  },
  {
    name: 'Germany',
    code: 'GER',
    confederation: 'UEFA',
    confederationOrder: 6,
    players: ['Neuer', 'ter Stegen', 'Kimmich', 'Rüdiger', 'Tah', 'Hummels', 'Gosens', 'Gündoğan', 'Musiala', 'Kroos', 'Wirtz', 'Florian Wirtz', 'Müller', 'Füllkrug', 'Havertz', 'Sané', 'Gnabry', 'Brandt', 'Nmecha'],
  },
  {
    name: 'Portugal',
    code: 'POR',
    confederation: 'UEFA',
    confederationOrder: 6,
    players: ['Diogo Costa', 'Patrício', 'Pepe', 'Rúben Dias', 'Nuno Mendes', 'Cancelo', 'Dalot', 'Palhinha', 'Bruno Fernandes', 'Bernardo Silva', 'Bernardo Silva', 'Pedro Neto', 'Cristiano Ronaldo', 'Félix', 'Leão', 'Rafael Leão', 'Gonçalo Ramos', 'A. Silva', 'João Neves'],
  },
  {
    name: 'Netherlands',
    code: 'NED',
    confederation: 'UEFA',
    confederationOrder: 6,
    players: ['Verbruggen', 'Flekken', 'van Dijk', 'de Ligt', 'Ake', 'Timber', 'Dumfries', 'Blind', 'de Jong', 'Schouten', 'Reijnders', 'Simons', 'Xavi Simons', 'Gakpo', 'Depay', 'Müller', 'Bergwijn', 'Weghorst', 'Malen'],
  },
  {
    name: 'Belgium',
    code: 'BEL',
    confederation: 'UEFA',
    confederationOrder: 6,
    players: ['Courtois', 'Casteels', 'Alderweireld', 'Vertonghen', 'Denayer', 'Doku', 'Meunier', 'De Bruyne', 'Tielemans', 'Onana', 'Witsel', 'Carrasco', 'Hazard', 'Lukaku', 'Trossard', 'Openda', 'Bakayoko', 'De Ketelaere', 'Theate'],
  },
  {
    name: 'Italy',
    code: 'ITA',
    confederation: 'UEFA',
    confederationOrder: 6,
    players: ['Donnarumma', 'Meret', 'Di Lorenzo', 'Acerbi', 'Bastoni', 'Mancini', 'Buongiorno', 'Barella', 'Jorginho', 'Cristante', 'Chiesa', 'Federico Chiesa', 'Politano', 'Scamacca', 'Immobile', 'Zaniolo', 'Gnonto', 'Locatelli', 'Pellegrini'],
  },
  {
    name: 'Croatia',
    code: 'CRO',
    confederation: 'UEFA',
    confederationOrder: 6,
    players: ['Livakovic', 'Ivusic', 'Gvardiol', 'Lovren', 'Dalic', 'Sutalo', 'Stanisic', 'Modric', 'Kovacic', 'Brozovic', 'Majer', 'Kramaric', 'Perisic', 'Pasalic', 'Orsic', 'Budimir', 'Petkovic', 'Klincaric', 'Sucic'],
  },
  {
    name: 'Denmark',
    code: 'DEN',
    confederation: 'UEFA',
    confederationOrder: 6,
    players: ['Schmeichel', 'Hojbjerg', 'Andersen', 'Christensen', 'Kjaer', 'Maehle', 'Ritsu', 'Delaney', 'Eriksen', 'Hoilund', 'Wind', 'Olsen', 'Lindstrom', 'Dolberg', 'Damsgaard', 'Skov Olsen', 'Cornelius', 'Wass', 'Braithwaite'],
  },
  {
    name: 'Poland',
    code: 'POL',
    confederation: 'UEFA',
    confederationOrder: 6,
    players: ['Szczęsny', 'Bednarek', 'Kiwior', 'Glik', 'Bereszyński', 'Frankowski', 'Zalewski', 'Zieliński', 'Krychowiak', 'Szymański', 'Grosicki', 'Lewandowski', 'Milik', 'Piątek', 'Puchacz', 'Skoras', 'Urbański', 'Świderski', 'Buksa'],
  },
  {
    name: 'Switzerland',
    code: 'SUI',
    confederation: 'UEFA',
    confederationOrder: 6,
    players: ['Sommer', 'Omlin', 'Akanji', 'Rodríguez', 'Elvedi', 'Schär', 'Widmer', 'Xhaka', 'Freuler', 'Zakaria', 'Ndoye', 'Vargas', 'Aebischer', 'Djuricic', 'Embolo', 'Okafor', 'Steffen', 'Duah', 'Seferovic'],
  },
  {
    name: 'Austria',
    code: 'AUT',
    confederation: 'UEFA',
    confederationOrder: 6,
    players: ['Pentz', 'Lindner', 'Laimer', 'Daniliuc', 'Träuner', 'Posch', 'Mwene', 'Stoeger', 'Lienhart', 'Ivic', 'Sabitzer', 'Baumgartner', 'Lainer', 'Arnautovic', 'Grillitsch', 'Gregoritsch', 'Onasanya', 'Wber', 'Wimmer'],
  },
  {
    name: 'Serbia',
    code: 'SRB',
    confederation: 'UEFA',
    confederationOrder: 6,
    players: ['Rajkovic', 'Milinkovic-Savic', 'Pavlovic', 'Spajic', 'Veljkovic', 'Erakovic', 'Mladenovic', 'Gudelj', 'Sergej Milinkovic', 'Savic', 'Tadic', 'Mitrovic', 'Vlahovic', 'Ristic', 'Kostic', 'Lukic', 'Ilic', 'Djuric', 'Gudelj'],
  },
  {
    name: 'Romania',
    code: 'ROU',
    confederation: 'UEFA',
    confederationOrder: 6,
    players: ['Nita', 'Târnovanu', 'Răducanu', 'Burcă', 'Nescheu', 'Camora', 'Manea', 'Marin', 'Stanciu', 'Răzvan Marin', 'Sălăgean', 'Deac', 'Drăguș', 'Olaru', 'Birligea', 'Tănase', 'Pușcaș', 'Coman', 'Cicâldău'],
  },
  {
    name: 'Slovenia',
    code: 'SVN',
    confederation: 'UEFA',
    confederationOrder: 6,
    players: ['Oblak', 'Vetso', 'Karnicnik', 'Bijol', 'Drkusic', 'Carvalho', 'Jure Balkovec', 'Cerar', 'Stankovic', 'Cerin', 'Lovric', 'Sporar', 'Sesko', 'Zajc', 'Elsnik', 'Vrsic', 'Vilfan', 'Korosec', 'Horvat'],
  },
  {
    name: 'Turkey',
    code: 'TUR',
    confederation: 'UEFA',
    confederationOrder: 6,
    players: ['Günok', 'Cakir', 'Demiral', 'Müldür', 'Kadıoğlu', 'Zeki Çelik', 'Kabak', 'Yazıcı', 'Çalhanoğlu', 'Hakan Çalhanoğlu', 'Kökcü', 'Güler', 'Arda Güler', 'Aktürkoğlu', 'Kerem Aktürkoğlu', 'Yılmaz', 'İrfan Can Kahveci', 'Ünal', 'Barış Alper Yılmaz'],
  },
];

const specialStickers = [
  { number: 961, name: 'Trofeo FIFA World Cup', type: 'special' },
  { number: 962, name: 'Balón Oficial', type: 'special' },
  { number: 963, name: 'Mascota Oficial', type: 'special' },
  { number: 964, name: 'Estadio MetLife', type: 'special' },
  { number: 965, name: 'Estadio SoFi', type: 'special' },
  { number: 966, name: 'Estadio AT&T', type: 'special' },
  { number: 967, name: 'Estadio Lumen Field', type: 'special' },
  { number: 968, name: 'Estadio BMO Field', type: 'special' },
  { number: 969, name: 'Alphonso Davies', type: 'special' },
  { number: 970, name: 'Antonee Robinson', type: 'special' },
  { number: 971, name: 'Edson Álvarez', type: 'special' },
  { number: 972, name: 'Gabriel Magalhães', type: 'special' },
  { number: 973, name: 'Harry Kane', type: 'special' },
  { number: 974, name: 'Yerry Mina', type: 'special' },
  { number: 975, name: 'Joshua Kimmich', type: 'special' },
  { number: 976, name: 'Lamine Yamal', type: 'special' },
  { number: 977, name: 'Lisandro Martínez', type: 'special' },
  { number: 978, name: 'José María Giménez', type: 'special' },
  { number: 979, name: 'Virgil van Dijk', type: 'special' },
  { number: 980, name: 'Weston McKennie', type: 'special' },
];

async function main() {
  console.log('Seeding database...');

  // Clear existing data
  await db.userSticker.deleteMany();
  await db.sticker.deleteMany();

  // Seed team stickers
  let stickerNumber = 1;

  for (const team of teams) {
    let teamStickerOrder = 0;

    // Badge sticker
    await db.sticker.create({
      data: {
        number: stickerNumber++,
        team: team.name,
        teamCode: team.code,
        type: 'badge',
        section: 'teams',
        sectionOrder: team.confederationOrder,
        teamOrder: teams.filter(t => t.confederation === team.confederation).indexOf(team) + 1,
        stickerOrder: teamStickerOrder++,
      },
    });

    // Team photo sticker
    await db.sticker.create({
      data: {
        number: stickerNumber++,
        team: team.name,
        teamCode: team.code,
        type: 'team_photo',
        section: 'teams',
        sectionOrder: team.confederationOrder,
        teamOrder: teams.filter(t => t.confederation === team.confederation).indexOf(team) + 1,
        stickerOrder: teamStickerOrder++,
      },
    });

    // Player stickers
    for (let i = 0; i < 18; i++) {
      await db.sticker.create({
        data: {
          number: stickerNumber++,
          team: team.name,
          teamCode: team.code,
          type: 'player',
          player: team.players[i] || `Jugador ${i + 1}`,
          section: 'teams',
          sectionOrder: team.confederationOrder,
          teamOrder: teams.filter(t => t.confederation === team.confederation).indexOf(team) + 1,
          stickerOrder: teamStickerOrder++,
        },
      });
    }
  }

  // Seed special stickers
  for (const special of specialStickers) {
    await db.sticker.create({
      data: {
        number: special.number,
        team: special.number <= 968 ? 'Introducción' : 'Coca-Cola Especiales',
        teamCode: 'SPE',
        type: 'special',
        player: special.name,
        section: 'special',
        sectionOrder: 7,
        teamOrder: special.number <= 968 ? 1 : 2,
        stickerOrder: special.number - 960,
      },
    });
  }

  console.log(`Seeded ${stickerNumber - 1} stickers successfully!`);
  console.log(`  - Team stickers: ${stickerNumber - 21} (from #1 to #960)`);
  console.log(`  - Special stickers: 20 (from #961 to #980)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
