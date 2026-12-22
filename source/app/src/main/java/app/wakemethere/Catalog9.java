package app.wakemethere;

/** v0.37: thirty more trinkets (some with battle effects) and recipes for eight of them. */
final class Catalog9 {
    private Catalog9() {}
    static final String JSON = ""
            + "{\"shop\":{\"x_silverring\":{\"name\":\"Silver Ring\",\"rar\":0,\"price\":180,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"A plain silver band\",\"mag\":4,\"mdef\":2},\"x_leathe"
            + "rwrap\":{\"name\":\"Leather Wraps\",\"rar\":0,\"price\":160,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"Wraps for steady hands\",\"atk\":2,\"dex\":3},\"x_pendantvigor\":{\"name"
            + "\":\"Pendant of Vigor\",\"rar\":0,\"price\":200,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"Warm to the touch\",\"hp\":35},\"x_bellanklet\":{\"name\":\"Bell Anklet\",\"rar\":0,"
            + "\"price\":220,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"Light feet, quick steps\",\"spd\":3,\"dex\":2},\"x_scarab\":{\"name\":\"Jade Scarab\",\"rar\":1,\"price\":320,\"kind\""
            + ":\"accessory\",\"cat\":\"gear\",\"d\":\"Restores a little HP each round\",\"hp\":20,\"fx\":\"regen\"},\"x_quillbrooch\":{\"name\":\"Quill Brooch\",\"rar\":1,\"price\":300,\"kind\":\""
            + "accessory\",\"cat\":\"gear\",\"d\":\"Restores some SP each round\",\"sp\":10,\"fx\":\"spregen\"},\"x_emberring\":{\"name\":\"Ember Ring\",\"rar\":1,\"price\":350,\"kin"
            + "d\":\"accessory\",\"cat\":\"gear\",\"d\":\"Fire damage +20%\",\"mag\":3,\"fx\":\"boost:fire\"},\"x_frostring\":{\"name\":\"Frost Ring\",\"rar\":1,\"price\":350,\"kind\":\"access"
            + "ory\",\"cat\":\"gear\",\"d\":\"Ice damage +20%\",\"mag\":3,\"fx\":\"boost:ice\"},\"x_stormring\":{\"name\":\"Storm Ring\",\"rar\":1,\"price\":350,\"kind\":\"accessory\",\"cat\":"
            + "\"gear\",\"d\":\"Thunder damage +20%\",\"mag\":3,\"fx\":\"boost:thunder\"},\"x_galering\":{\"name\":\"Gale Ring\",\"rar\":1,\"price\":350,\"kind\":\"accessory\",\"cat\":\"gear\""
            + ",\"d\":\"Wind damage +20%\",\"mag\":3,\"fx\":\"boost:wind\"},\"x_salamander\":{\"name\":\"Salamander Scale\",\"rar\":1,\"price\":380,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\""
            + ":\"Fire damage taken -30%\",\"mdef\":4,\"fx\":\"resist:fire\"},\"x_selkie\":{\"name\":\"Selkie Pearl\",\"rar\":1,\"price\":380,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"Ice damage taken -30%\",\"mdef\":4,\"fx\":\"resist:ice\"},\"x_grounding\":{\"name\":\"Grounding Stone\",\"rar\":1,\"price\":380,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"Thunder damage taken -30%\",\"mdef\":4,\"fx\":\"resist:thunder\"},\"x_hawkeye\":{\"name\":\"Hawk-Eye Monocle\",\"rar\":1,\"price\":420,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"Critical chance +10%\",\"dex\":4,\"fx\":\"crit\"},\"x_spurs\":{\"name\":\"Silver Spurs\",\"rar\":1,\"price\":420,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"Grants Priority in the opening round\",\"spd\":2,\"fx\":\"first\"},\"x_thornband\":{\"name\":\"Thorn Band\",\"rar\":1,\"price\":440,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"Reflects 15% of damage taken\",\"def\":4,\"fx\":\"thorns\"},\"x_vampfang\":{\"name\":\"Vampire Fang\",\"rar\":2,\"price\":0,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"Absorbs 10% of damage dealt as HP\",\"atk\":6,\"fx\":\"lifesteal\"},\"x_aegis\":{\"name\":\"Aegis Shard\",\"rar\":2,\"price\":0,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"Starts each battle with Guard up\",\"def\":8,\"mdef\":4,\"fx\":\"guard\"},\"x_hourglass\":{\"name\":\"Sand Hourglass\",\"rar\":2,\"price\":0,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"Starts each battle with +1 BP\",\"spd\":2,\"fx\":\"bp\"},\"x_sunstone\":{\"name\":\"Sunstone\",\"rar\":2,\"price\":0,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"Light damage +20%\""
            + ",\"mag\":6,\"fx\":\"boost:light\"},\"x_nightstone\":{\"name\":\"Nightstone\",\"rar\":2,\"price\":0,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"Dark damage +20%\",\"mag\":6,\""
            + "fx\":\"boost:dark\"},\"x_mutya\":{\"name\":\"Mutya Pearl\",\"rar\":2,\"price\":0,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"A Filipino charm-pearl of good fortune\",\"dex\":6,"
            + "\"hp\":30,\"fx\":\"crit\"},\"x_omamori\":{\"name\":\"Omamori\",\"rar\":2,\"price\":0,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"A Japanese shrine charm that wards off harm\",\""
            + "def\":4,\"mdef\":6,\"fx\":\"regen\"},\"x_tumbaga\":{\"name\":\"Tumbaga Idol\",\"rar\":2,\"price\":0,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"A gold-copper figure from the An"
            + "des\",\"mag\":6,\"sp\":15,\"fx\":\"spregen\"},\"x_hamsa\":{\"name\":\"Hamsa Hand\",\"rar\":3,\"price\":0,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"An open-hand amulet against"
            + " misfortune\",\"mdef\":10,\"hp\":40,\"fx\":\"resist:dark\"},\"x_scarabgold\":{\"name\":\"Golden Scarab\",\"rar\":3,\"price\":0,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"The b"
            + "eetle of the rising sun\",\"hp\":80,\"def\":5,\"fx\":\"regen\"},\"x_gungnirtip\":{\"name\":\"Spearhead Talisman\",\"rar\":3,\"price\":0,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\""
            + ":\"Strikes hard and first\",\"atk\":10,\"spd\":3,\"fx\":\"first\"},\"x_megingjord\":{\"name\":\"Megingjord\",\"rar\":4,\"price\":0,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"T"
            + "hor's belt of strength\",\"atk\":16,\"def\":6,\"fx\":\"crit\"},\"x_andvaranaut\":{\"name\":\"Andvaranaut\",\"rar\":4,\"price\":0,\"kind\":\"accessory\",\"cat\":\"gear\",\"d\":\"The"
            + " dwarf's ring that draws gold to it\",\"atk\":8,\"mag\":8,\"fx\":\"lifesteal\"},\"x_cintamani\":{\"name\":\"Cintamani Stone\",\"rar\":4,\"price\":0,\"kind\":\"accessory\",\"cat\":\""
            + "gear\",\"d\":\"The wish-fulfilling jewel\",\"mag\":16,\"sp\":30,\"fx\":\"spregen\"}},\"recipes\":{\"r_scarab\":{\"name\":\"Jade Scarab\",\"makes\":\"x_scarab\",\"n\":1,\"needs\":{\""
            + "m_crystal\":1,\"m_gel\":3},\"coins\":120},\"r_emberring\":{\"name\":\"Ember Ring\",\"makes\":\"x_emberring\",\"n\":1,\"needs\":{\"m_ore\":2,\"m_dust\":1},\"coins\":150},\"r_frostri"
            + "ng\":{\"name\":\"Frost Ring\",\"makes\":\"x_frostring\",\"n\":1,\"needs\":{\"m_ore\":2,\"m_scale\":1},\"coins\":150},\"r_stormring\":{\"name\":\"Storm Ring\",\"makes\":\"x_stormrin"
            + "g\",\"n\":1,\"needs\":{\"m_ore\":2,\"m_feather\":2},\"coins\":150},\"r_thornband\":{\"name\":\"Thorn Band\",\"makes\":\"x_thornband\",\"n\":1,\"needs\":{\"m_ore\":3,\"m_fang\":2},\""
            + "coins\":180},\"r_hawkeye\":{\"name\":\"Hawk-Eye Monocle\",\"makes\":\"x_hawkeye\",\"n\":1,\"needs\":{\"m_crystal\":1,\"m_feather\":3},\"coins\":200},\"r_vampfang\":{\"name\":\"Vamp"
            + "ire Fang\",\"makes\":\"x_vampfang\",\"n\":1,\"needs\":{\"m_fang\":4,\"m_heart\":1},\"coins\":300},\"r_aegis\":{\"name\":\"Aegis Shard\",\"makes\":\"x_aegis\",\"n\":1,\"needs\":{\"m"
            + "_ore\":5,\"m_heart\":1},\"coins\":300}}}";
}
