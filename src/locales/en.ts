import type { LocalePack } from './types';

// Prayers are copied from published sources. Keep the source with the text.
const pack: LocalePack = {
  form: {
    opening: [
      'signOfCross',
      'creed',
      'ourFather',
      'hailMary',
      'hailMary',
      'hailMary',
      'gloryBe',
    ],
    decade: [
      'mystery',
      'ourFather',
      'hailMary',
      'hailMary',
      'hailMary',
      'hailMary',
      'hailMary',
      'hailMary',
      'hailMary',
      'hailMary',
      'hailMary',
      'hailMary',
      'gloryBe',
      'fatima',
    ],
    closing: ['hailHolyQueen', 'closing', 'signOfCross'],
  },
  prayers: {
    // https://liturgyoffice.org/Prayer/Traditional/Prayers.shtml
    signOfCross: {
      name: 'Sign of the Cross',
      text: `In the name of the Father
and of the Son
and of the Holy Spirit. Amen.`,
    },
    // https://www.catholic.org/prayers/rosary.php
    creed: {
      name: 'Apostles’ Creed',
      text: `I believe in God, the Father Almighty, Creator of heaven and earth;
and in Jesus Christ, His only Son, our Lord;
who was conceived by the Holy Spirit, born of the Virgin Mary,
suffered under Pontius Pilate, was crucified, died, and was buried.
He descended into hell; the third day He arose again from the dead;
He ascended into heaven, sitteth at the right hand of God, the Father Almighty;
from thence He shall come to judge the living and the dead.
I believe in the Holy Spirit, the Holy Catholic Church, the communion of saints,
the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.`,
    },
    // https://www.vatican.va/special/rosary/documents/misteri_en.html
    ourFather: {
      name: 'Our Father',
      text: `Our Father, who art in heaven,
hallowed be thy name,
thy kingdom come,
thy will be done on earth as it is in heaven.
Give us this day our daily bread
and forgive us our trespasses
as we forgive those who trespass against us,
and lead us not into temptation
but deliver us from evil. Amen.`,
    },
    // https://www.vatican.va/special/rosary/documents/misteri_en.html
    hailMary: {
      name: 'Hail Mary',
      text: `Hail, Mary, full of grace,
the Lord is with thee:
blessed art thou among women,
and blessed is the fruit of thy womb, Jesus.
Holy Mary, Mother of God,
pray for us sinners,
now, and at the hour of our death. Amen.`,
    },
    // https://www.vatican.va/special/rosary/documents/misteri_en.html
    gloryBe: {
      name: 'Glory Be',
      text: `Glory be to the Father, and to the Son, and to the Holy Spirit.
As it was in the beginning, is now, and ever shall be,
world without end. Amen.`,
    },
    // https://www.bc.edu/bc-web/centers/church21/programs/Pray_It_Forward/How-to-Pray-the-Rosary.html
    fatima: {
      name: 'Fatima Prayer',
      text: `O my Jesus, forgive us our sins,
save us from the fires of hell,
and lead all souls to Heaven,
especially those in most need of Your Mercy.`,
    },
    // https://www.vatican.va/special/rosary/documents/misteri_en.html
    hailHolyQueen: {
      name: 'Hail, Holy Queen',
      text: `Hail, holy Queen, mother of mercy;
hail, our life, our sweetness and our hope.
To thee do we cry, poor banished children of Eve;
to thee do we send up our sighs,
mourning and weeping in this valley of tears.
Turn then, most gracious advocate,
thine eyes of mercy towards us;
and after this our exile,
show unto us the blessed fruit of thy womb, Jesus.
O clement, O loving, O sweet Virgin Mary. Amen.`,
    },
    // Verse and response: https://www.catholic.org/prayers/rosary.php
    // Prayer: https://www.savior.org/rosary/prayer-after-the-rosary/
    closing: {
      name: 'Closing Prayer',
      text: `Pray for us, O Holy Mother of God,
that we may be made worthy of the promises of Christ.

Let us pray.
O God, whose only begotten Son, by His life, death and resurrection, has purchased for us the rewards of eternal life; grant, we beseech Thee, that, meditating upon these mysteries of the Most Holy Rosary of the Blessed Virgin Mary, we may imitate what they contain and obtain what they promise, through the same Christ our Lord. Amen.`,
    },
  },
  // Titles follow https://www.vatican.va/special/rosary/documents/misteri_en.html
  mysteries: {
    joyful: {
      name: 'Joyful Mysteries',
      titles: [
        'The Annunciation',
        'The Visitation',
        'The Birth of Our Lord',
        'The Presentation in the Temple',
        'The Finding of Jesus in the Temple',
      ],
    },
    luminous: {
      name: 'Luminous Mysteries',
      titles: [
        'The Baptism in the Jordan',
        'The Wedding Feast of Cana',
        'The Proclamation of the Kingdom of God',
        'The Transfiguration',
        'The Institution of the Eucharist',
      ],
    },
    sorrowful: {
      name: 'Sorrowful Mysteries',
      titles: [
        'The Agony in the Garden',
        'The Scourging at the Pillar',
        'The Crowning with Thorns',
        'The Carrying of the Cross',
        'The Crucifixion',
      ],
    },
    glorious: {
      name: 'Glorious Mysteries',
      titles: [
        'The Resurrection',
        'The Ascension',
        'The Descent of the Holy Spirit',
        'The Assumption',
        'The Crowning of Our Lady Queen of Heaven',
      ],
    },
  },
  intentions: ['For faith', 'For hope', 'For love'],
  ui: {
    appName: 'Rosary',
    opening: 'Opening',
    closing: 'Closing',
    mystery: 'Mystery',
    start: 'Start',
    back: 'Back',
    next: 'Next',
    finish: 'Finish',
    settings: 'Settings',
    close: 'Close',
    language: 'Language',
    theme: 'Theme',
    themes: { auto: 'Match device', light: 'Light', dark: 'Dark', eink: 'E-ink' },
    text: 'Text',
    prayerText: 'Show prayer text',
    hailMaryText: 'Show Hail Mary text',
    mysteries: 'Mysteries',
    restart: 'Start again',
  },
};

export default pack;
