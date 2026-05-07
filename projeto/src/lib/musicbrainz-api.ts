import { TreeNode } from './tree-types'

const BASE_URL = 'https://musicbrainz.org/ws/2'
const USER_AGENT = 'TreeVisualizerApp/1.0 (tree-visualizer-demo)'

export interface MusicBrainzArtist {
  id: string
  name: string
  'sort-name': string
  disambiguation?: string
  type?: string
  country?: string
}

interface MusicBrainzReleaseGroup {
  id: string
  title: string
  'primary-type'?: string
  'first-release-date'?: string
}

interface MusicBrainzRelease {
  id: string
  title: string
  date?: string
  status?: string
  country?: string
}

interface MusicBrainzRecording {
  id: string
  title: string
  length?: number
}

async function fetchWithRateLimit(url: string): Promise<Response> {
  const response = await fetch(url, {
    headers: {
      'User-Agent': USER_AGENT,
      'Accept': 'application/json'
    }
  })
  
  if (!response.ok) {
    throw new Error(`MusicBrainz API error: ${response.status}`)
  }
  
  return response
}

export async function searchArtist(query: string): Promise<MusicBrainzArtist[]> {
  const url = `${BASE_URL}/artist?query=${encodeURIComponent(query)}&fmt=json&limit=5`
  const response = await fetchWithRateLimit(url)
  const data = await response.json()
  return data.artists || []
}

export async function getArtistReleaseGroups(artistId: string): Promise<MusicBrainzReleaseGroup[]> {
  const url = `${BASE_URL}/release-group?artist=${artistId}&fmt=json&limit=10`
  const response = await fetchWithRateLimit(url)
  const data = await response.json()
  return data['release-groups'] || []
}

export async function getReleaseGroupReleases(releaseGroupId: string): Promise<MusicBrainzRelease[]> {
  const url = `${BASE_URL}/release?release-group=${releaseGroupId}&fmt=json&limit=5`
  const response = await fetchWithRateLimit(url)
  const data = await response.json()
  return data.releases || []
}

export async function getReleaseRecordings(releaseId: string): Promise<MusicBrainzRecording[]> {
  const url = `${BASE_URL}/recording?release=${releaseId}&fmt=json&limit=10`
  const response = await fetchWithRateLimit(url)
  const data = await response.json()
  return data.recordings || []
}

export async function buildArtistTree(artistName: string): Promise<TreeNode | null> {
  try {
    // Search for artist
    const artists = await searchArtist(artistName)
    if (artists.length === 0) return null
    
    const artist = artists[0]
    
    // Build root node (Artist)
    const rootNode: TreeNode = {
      id: artist.id,
      name: artist.name,
      type: 'artist',
      data: {
        sortName: artist['sort-name'],
        disambiguation: artist.disambiguation,
        type: artist.type,
        country: artist.country
      },
      children: [],
      parentId: null
    }
    
    // Get release groups (álbums, singles, etc.)
    const releaseGroups = await getArtistReleaseGroups(artist.id)
    
    for (const rg of releaseGroups.slice(0, 5)) { // Limit to 5 release groups
      const releaseGroupNode: TreeNode = {
        id: rg.id,
        name: rg.title,
        type: 'release-group',
        data: {
          type: rg['primary-type'],
          firstReleaseDate: rg['first-release-date']
        },
        children: [],
        parentId: artist.id
      }
      
      // Get releases for each release group
      const releases = await getReleaseGroupReleases(rg.id)
      
      for (const release of releases.slice(0, 3)) { // Limit to 3 releases
        const releaseNode: TreeNode = {
          id: release.id,
          name: release.title,
          type: 'release',
          data: {
            date: release.date,
            status: release.status,
            country: release.country
          },
          children: [],
          parentId: rg.id
        }
        
        // Get recordings for the first release only (to avoid too many API calls)
        if (releases.indexOf(release) === 0) {
          const recordings = await getReleaseRecordings(release.id)
          
          for (const recording of recordings.slice(0, 5)) { // Limit to 5 recordings
            const recordingNode: TreeNode = {
              id: recording.id,
              name: recording.title,
              type: 'recording',
              data: {
                length: recording.length
              },
              children: [],
              parentId: release.id
            }
            releaseNode.children.push(recordingNode)
          }
        }
        
        releaseGroupNode.children.push(releaseNode)
      }
      
      rootNode.children.push(releaseGroupNode)
    }
    
    return rootNode
  } catch (error) {
    console.error('Error building artist tree:', error)
    throw error
  }
}

// Create a sample tree for demonstration
export function createSampleTree(): TreeNode {
  return {
    id: 'sample-artist',
    name: 'Artista Exemplo',
    type: 'artist',
    data: { country: 'BR' },
    children: [
      {
        id: 'álbum-1',
        name: 'Primeiro Álbum',
        type: 'release-group',
        data: { type: 'Álbum', firstReleaseDate: '2020' },
        parentId: 'sample-artist',
        children: [
          {
            id: 'release-1-1',
            name: 'Edição Nacional',
            type: 'release',
            data: { country: 'BR' },
            parentId: 'álbum-1',
            children: [
              {
                id: 'track-1',
                name: 'Faixa 1 - Introdução',
                type: 'recording',
                data: { length: 180000 },
                parentId: 'release-1-1',
                children: []
              },
              {
                id: 'track-2',
                name: 'Faixa 2 - Principal',
                type: 'recording',
                data: { length: 240000 },
                parentId: 'release-1-1',
                children: []
              }
            ]
          },
          {
            id: 'release-1-2',
            name: 'Edição Internacional',
            type: 'release',
            data: { country: 'US' },
            parentId: 'álbum-1',
            children: []
          }
        ]
      },
      {
        id: 'álbum-2',
        name: 'Segundo Álbum',
        type: 'release-group',
        data: { type: 'Álbum', firstReleaseDate: '2022' },
        parentId: 'sample-artist',
        children: [
          {
            id: 'release-2-1',
            name: 'Versão Deluxe',
            type: 'release',
            data: { status: 'Official' },
            parentId: 'álbum-2',
            children: [
              {
                id: 'track-3',
                name: 'Nova Canção',
                type: 'recording',
                data: { length: 200000 },
                parentId: 'release-2-1',
                children: []
              }
            ]
          }
        ]
      },
      {
        id: 'single-1',
        name: 'Single Especial',
        type: 'release-group',
        data: { type: 'Single', firstReleaseDate: '2023' },
        parentId: 'sample-artist',
        children: []
      }
    ],
    parentId: null
  }
}
