import*as fs from'fs';import*as R from'resedit';
const[,,f,v]=process.argv,exe=R.NtExecutable.from(fs.readFileSync(f)),res=R.NtExecutableResource.from(exe),n=[...v.split('.').map(Number),0];
const ico=R.Data.IconFile.from(fs.readFileSync(new URL('icone.ico',import.meta.url)));
const g=R.Resource.IconGroupEntry.fromEntries(res.entries)[0];R.Resource.IconGroupEntry.replaceIconsForResource(res.entries,g.id,g.lang,ico.icons.map(i=>i.data));
const vi=R.Resource.VersionInfo.fromEntries(res.entries)[0];vi.setFileVersion(...n);vi.setProductVersion(...n);
for(const l of vi.getAllLanguagesForStringValues())vi.setStringValues(l,{FileDescription:'Morphelia',ProductName:'Morphelia',CompanyName:'João Vitor',InternalName:'Morphelia',OriginalFilename:'Morphelia.exe',LegalCopyright:'João Vitor'});
vi.outputToResourceEntries(res.entries);res.outputResource(exe);fs.writeFileSync(f,Buffer.from(exe.generate()));console.log('exe ok');
