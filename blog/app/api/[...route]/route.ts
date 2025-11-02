import { Hono } from 'hono'
import { handle } from 'hono/vercel'

const app = new Hono().basePath('/api')

app.get('/hello', (c) => {
  return c.json({
    message: 'Hello from Hono!'
  })
})

// Esempio di lista di blog posts
const blogPosts = [
  {
    id: '1',
    title: 'Primo Post',
    content: 'Contenuto del primo post',
    author: 'Autore 1',
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    title: 'Secondo Post',
    content: 'Contenuto del secondo post',
    author: 'Autore 2',
    createdAt: new Date().toISOString()
  }
]

// GET /api/blog - Ottiene tutti i blog posts
app.get('/blog', (c) => {  
  return c.json({
    posts: blogPosts,
    total: blogPosts.length
  })
})

// GET /api/blog/:id - Ottiene un blog post specifico per ID
app.get('/blog/:id', (c) => {
  const id = c.req.param('id')
  const blogPost = blogPosts.find((post) => post.id === id)
  
  if (!blogPost) {
    return c.json({ message: 'Blog post not found' }, 404)
  }
  
  return c.json(blogPost)
})

app.post('/blog', async (c) => {
  const { title, content, author } = await c.req.json()
  blogPosts.push({
    id: (blogPosts.length + 1).toString(),
    title,
    content,
    author,
    createdAt: new Date().toISOString()
  })
  return c.json({ message: 'Blog post created successfully' })
})

app.put('/blog/:id', async (c) => {
  const { id } = c.req.param()
  const { title, content, author } = await c.req.json()
  const blogPost = blogPosts.find((post) => post.id === id)
  if (!blogPost) {
    return c.json({ message: 'Blog post not found' }, 404)
  }
  blogPost.title = title
  blogPost.content = content
  blogPost.author = author
  blogPost.createdAt = new Date().toISOString()
  return c.json({ message: 'Blog post updated successfully' })
})

app.delete('/blog/:id', async (c) => {
  const { id } = c.req.param()
  const blogPost = blogPosts.find((post) => post.id === id)
  if (!blogPost) {
    return c.json({ message: 'Blog post not found' }, 404)
  }
  blogPosts.splice(blogPosts.indexOf(blogPost), 1)
  return c.json({ message: 'Blog post deleted successfully' })
})

export const GET = handle(app)
export const POST = handle(app)
export const PUT = handle(app)
export const DELETE = handle(app)
