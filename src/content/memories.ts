export interface Memory {
  id: string
  dateLabel: string
  dateTime?: string
  title: string
  imageSrc: string
  imageAlt: string
  story: string
}

const memory = (
  id: string,
  title: string,
  imageAlt: string,
  story: string,
  dateLabel = '2026',
  dateTime?: string,
): Memory => ({
  id,
  dateLabel,
  dateTime,
  title,
  imageSrc: `/assets/recuerdos/${id}.jpg`,
  imageAlt,
  story,
})

export const memories: readonly Memory[] = [
  memory('recuerdo-01', 'Mesa en familia', 'Toda la familia alrededor de la mesa brindando', 'De esas comidas que se alargan porque nadie quiere que acaben.'),
  memory('recuerdo-02', 'Esa cara', 'Lidia en el sofá con la mano en la cara', 'Hasta el toto de estudiar.'),
  memory('recuerdo-03', 'La estudiante del año', 'Lidia riendo en el escritorio y el gato mirándola', 'Estudiando, con el gato de supervisor oficial.'),
  memory('recuerdo-04', 'Team Alpha', 'Foto de grupo del Team Alpha tras una carrera', 'Camisetas amarillas, dorsales y la pancarta del equipo.'),
  memory('recuerdo-05', 'La bola negra, la película del año (y la única)', 'Carlos y Lidia en el cine con palomitas', 'Palomitas gigantes y la sala casi para nosotros.'),
  memory('recuerdo-06', 'El patriota: este año hemos ido al teatro de Alcalá de Guadaíra todo lo que no habíamos ido nunca', 'Carlos y Lidia en el patio de butacas de un teatro', 'Una de nuestras salidas de teatro de este año.'),
  memory('recuerdo-07', 'Todo le gusta a mi niña', 'Lidia enseñando unas mallas burdeos en una tienda de deporte', 'La sonrisa de quien ya ha encontrado lo que buscaba.'),
  memory('recuerdo-08', 'Carrera de Nervión San Pablo', 'Lidia corriendo y sonriendo en la carrera de Nervión San Pablo', 'Entrando con esa sonrisa, como si no costara nada.', '4 de octubre de 2026', '2026-10-04'),
  memory('recuerdo-09', 'Conciertazo en Madrid', 'Lidia de noche con un vaso de fiesta en la mano', 'Brillo en los ojos y vaso en alto.'),
  memory('recuerdo-10', 'El bizcocho sube, sube', 'Carlos enseñando un bizcocho desbordado de la taza', 'El experimento de cocina que se salió, literalmente, de la taza.'),
  memory('recuerdo-11', 'Dormido en el aeropuerto', 'Carlos dormido en los asientos de un aeropuerto', 'La espera se hizo larga y el sueño ganó.'),
  memory('recuerdo-12', 'Donando sangre', 'Lidia con el algodón en el brazo tras donar sangre, comiendo un bocadillo', 'Donar sangre y reponer fuerzas con el bocadillo de después.'),
  memory('recuerdo-13', 'Eclipse solar en el chalé, el evento estelar del año', 'Foto en familia al atardecer junto a la piscina', 'Atardecer, bañador y gafas de eclipse en familia.'),
  memory('recuerdo-14', 'Caras pintadas', 'Foto en familia con las caras pintadas de payasos y gatos', 'No sabía si poner esta o la versión IA que mandó el titi.'),
  memory('recuerdo-15', 'De graduación: ¡enhorabuena, eres la psicóloga del año!', 'Lidia, Carlos y una familiar sonriendo frente a una pared de mármol', 'Foto de familia de las que hay que guardar.'),
  memory('recuerdo-16', 'Puerta del Sol', 'Lidia, Carlos y una familiar en la Puerta del Sol de Madrid', 'Madrid, con el reloj de la Puerta del Sol detrás.'),
  memory('recuerdo-17', 'El vestido', 'Lidia probándose un vestido blanco largo en casa', 'Increíble cómo puede entrarte el vestido de comunión...'),
  memory('recuerdo-18', 'Tardeos en el Alamillo', 'Picnic en familia en una mesa del parque', 'Mesa de picnic, sombra de árboles y sobremesa larga.'),
  memory('recuerdo-19', 'De feria', 'Grupo de amigos en la feria, ellas con traje de flamenca negro', 'Trajes de flamenca, casetas y la feria en pleno ambiente.'),
  memory('recuerdo-20', 'Brindis después de ver al bizcochito', 'Lidia brindando con dos familiares en un bar', 'Brindis con los tuyos, riendo antes de chocar los vasos.'),
  memory('recuerdo-21', 'Mejor show de comedia del año', 'Carlos y Lidia en un auditorio antes de un espectáculo', 'Los que fuimos a ver por Sevilla mejor los borramos de la memoria :)'),
  memory('recuerdo-22', 'Granada', 'Carlos y Lidia con la Alhambra al fondo', 'La Alhambra detrás y nosotros delante, como debe ser.'),
  memory('recuerdo-23', 'Esta foto representa el 90 % de todas las salidas del año', 'Lidia frente al espejo de una tienda con un abrigo beige', 'Foto de espejo probándote el abrigo.'),
  memory('recuerdo-24', 'TFG súper ready y legal', 'Lidia estudiando con el portátil lleno de notas adhesivas', 'Post-its por todas partes y tú aguantando como una campeona.'),
  {
    ...memory('buggies-canarias', 'Pilotos de buggy', 'Carlos y Lidia montados en un buggy en Canarias', 'Casco, polvo y risas a toda velocidad por Canarias.'),
    imageSrc: '/assets/trips/buggies-canarias.jpg',
  },
  {
    ...memory('buggies-canarias-02', 'Listos para arrancar', 'Carlos y Lidia junto a la fila de buggies en Canarias', 'Antes de arrancar, con todos los buggies en fila esperándonos.'),
    imageSrc: '/assets/trips/buggies-canarias-02.jpg',
  },
]
