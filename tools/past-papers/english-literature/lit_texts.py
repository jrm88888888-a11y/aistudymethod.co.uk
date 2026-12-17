"""Set texts for GCSE English Literature (AQA 8702 Version 1.3; Pearson 1ET0 Issue 2). Keys are our own lower-case keys
(the builder shows them as names only). TITLES maps a normalised title as printed on the papers to its key."""
import re
UNITS = {
 "aqa": [
  ("shakespeare", "Shakespeare", [("macbeth","Macbeth"),("romeojuliet","Romeo and Juliet"),("tempest","The Tempest"),("merchant","The Merchant of Venice"),("muchado","Much Ado About Nothing"),("juliuscaesar","Julius Caesar")]),
  ("novel", "The 19th-century novel", [("jekyll","The Strange Case of Dr Jekyll and Mr Hyde"),("christmascarol","A Christmas Carol"),("greatexpectations","Great Expectations"),("janeeyre","Jane Eyre"),("frankenstein","Frankenstein"),("prideprejudice","Pride and Prejudice"),("signoffour","The Sign of Four")]),
  ("modern", "Modern prose or drama", [("inspectorcalls","An Inspector Calls"),("bloodbrothers","Blood Brothers"),("historyboys","The History Boys (last exam 2024)"),("dna","DNA"),("curiousincident","The Curious Incident of the Dog in the Night-Time (last exam 2024)"),("tasteofhoney","A Taste of Honey"),("princesshustler","Princess & The Hustler (first exam 2025)"),("leavetaking","Leave Taking (first exam 2025)"),("lordoftheflies","Lord of the Flies"),("tellingtales","Telling Tales (AQA Anthology)"),("animalfarm","Animal Farm"),("neverletmego","Never Let Me Go (last exam 2024)"),("anitaandme","Anita and Me"),("pigeonenglish","Pigeon English"),("mynameisleon","My Name is Leon (first exam 2025)")]),
  ("poetry", "Poetry anthology: Poems Past and Present", [("loverel","Love and Relationships"),("powerconflict","Power and Conflict"),("worldslives","Worlds and Lives (first exam 2025)")]),
  ("unseen", "Unseen poetry", []),
 ],
 "edexcel": [
  ("shakespeare", "Shakespeare", [("macbeth","Macbeth"),("tempest","The Tempest"),("romeojuliet","Romeo and Juliet"),("muchado","Much Ado About Nothing"),("twelfthnight","Twelfth Night"),("merchant","The Merchant of Venice")]),
  ("modern", "Post-1914 British play or novel", [("inspectorcalls","An Inspector Calls"),("hobsonschoice","Hobson’s Choice"),("bloodbrothers","Blood Brothers"),("journeysend","Journey’s End"),("empress","The Empress (from 2021)"),("refugeeboy","Refugee Boy (from 2021)"),("animalfarm","Animal Farm"),("lordoftheflies","Lord of the Flies"),("anitaandme","Anita and Me"),("womaninblack","The Woman in Black"),("coramboy","Coram Boy (from 2021)"),("boysdontcry","Boys Don’t Cry (from 2021)")]),
  ("novel", "19th-century novel", [("janeeyre","Jane Eyre"),("greatexpectations","Great Expectations"),("jekyll","Dr Jekyll and Mr Hyde"),("christmascarol","A Christmas Carol"),("prideprejudice","Pride and Prejudice"),("silasmarner","Silas Marner"),("frankenstein","Frankenstein")]),
  ("poetry", "Pearson Poetry Anthology", [("relationships","Relationships"),("conflict","Conflict"),("timeplace","Time and Place"),("belonging","Belonging (from 2021)")]),
  ("unseen", "Unseen poetry", []),
 ]}
def norm(t): return re.sub(r"[^a-z]", "", t.lower().replace("&", "and"))
TITLES = {}
for k, pats in {
 "macbeth":["macbeth"],"romeojuliet":["romeoandjuliet"],"tempest":["thetempest"],"merchant":["themerchantofvenice"],"muchado":["muchadoaboutnothing"],
 "juliuscaesar":["juliuscaesar"],"twelfthnight":["twelfthnight"],
 "jekyll":["thestrangecaseofdrjekyll","thestrangecaseofdrjekyllandmrhyde","drjekyllandmrhyde"],"christmascarol":["achristmascarol"],"greatexpectations":["greatexpectations"],
 "janeeyre":["janeeyre"],"frankenstein":["frankenstein"],"prideprejudice":["prideandprejudice"],"signoffour":["thesignoffour"],"silasmarner":["silasmarner"],
 "inspectorcalls":["aninspectorcalls"],"bloodbrothers":["bloodbrothers"],"historyboys":["thehistoryboys"],"dna":["dna"],
 "curiousincident":["thecuriousincidentofthe","thecuriousincidentofthedoginthe","thecuriousincidentofthedoginthenighttime"],"tasteofhoney":["atasteofhoney"],
 "princesshustler":["princessandthehustler"],"leavetaking":["leavetaking"],"lordoftheflies":["lordoftheflies"],"tellingtales":["tellingtales"],"animalfarm":["animalfarm"],
 "neverletmego":["neverletmego"],"anitaandme":["anitaandme"],"pigeonenglish":["pigeonenglish"],"mynameisleon":["mynameisleon"],
 "hobsonschoice":["hobsonschoice"],"journeysend":["journeysend"],"empress":["theempress"],"refugeeboy":["refugeeboy"],"womaninblack":["thewomaninblack"],
 "coramboy":["coramboy"],"boysdontcry":["boysdontcry"],
 "loverel":["loveandrelationships"],"powerconflict":["powerandconflict"],"worldslives":["worldsandlives"],
 "relationships":["relationships"],"conflict":["conflict"],"timeplace":["timeandplace"],"belonging":["belonging"],"unseen":["unseenpoetry"]}.items():
    for p in pats: TITLES[p] = k
def key_for(title):
    n = norm(title)
    if n in TITLES: return TITLES[n]
    for p in sorted(TITLES, key=len, reverse=True):
        if n.endswith(p) and len(p) >= 6: return TITLES[p]   # "Robert Louis Stevenson The Strange Case…" style rows
    return None
