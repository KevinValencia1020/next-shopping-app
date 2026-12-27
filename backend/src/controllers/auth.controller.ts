/**
    @file: auth.controller.ts
    @description: Este archivo contiene el controlador de autenticacion para la aplicacion. Se encarga de manejar las solicitudes relacionadas con el registro de usuarios, incluyendo la creacion de nuevos usuarios en la base de datos, la verificacion de correos electrónicos duplicados, el hash de contraseñas y la generacion de tokens JWT para la autenticación.
*/
import { type Request, type Response } from 'express';
import prisma from '../lib/prisma.ts';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../lib/config.ts';

export const registerUser = async (req: Request, res: Response) => {
  try {
    const objectKeys = req.body ?? {};
    const { firstName, lastName, email, phone, password } = objectKeys;

    const errors = validateRegistration(objectKeys);
    if (errors.length > 0) {
      return res.status(400).json({ message: 'Errores de validación', errors });
    }

    const firstNameTrimmed = firstName.trim();
    const lastNameTrimmed = lastName.trim();
    const emailTrimmed = email.trim().toLowerCase();
    const phoneNormalized = phone?.trim() || undefined;

    const emailExists = await prisma.user.findUnique({
      where: {
        email: emailTrimmed,
      }
    });

    if (emailExists) {
      return res.status(409).json({ message: 'El email ya esta registrado'});
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: {
        firstName: firstNameTrimmed,
        lastName: lastNameTrimmed,
        email: emailTrimmed,
        phone: phoneNormalized,
        password: hashedPassword,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        role: true,
      }
    });
    
    const token = jwt.sign({ id: newUser.id}, JWT_SECRET, { expiresIn: '1h' });
    
    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 60 * 60 * 1000 });
    
    res.status(201).json({ message: 'Usuario registrado exitosamente', user: newUser });

  } catch (err) {
    console.error('Error al registrar el usuario:', err);
    res.status(500).json({ message: 'Error al registrar el usuario' });
  }
}

export const validateRegistration = (body: Record<string, unknown>): string[] => {
  const errors: string[] = [];

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // formato de email
  const passwordRegex = /^.{8,}$/; // al menos 8 caracteres
  const nameRegex = /^[\p{L}\s]+$/u; // solo letras, incluyendo acentos y caracteres unicode
  const phoneRegex = /^[0-9]{10}$/; // solo numeros de 10 digitos
  const phoneEmpty = body.phone === undefined || (typeof body.phone === 'string' && body.phone.trim() === '');

  if (typeof body.email !== 'string' || !emailRegex.test(body.email.trim().toLowerCase())) {
    errors.push('El email es requerido y debe ser un email valido');
  }

  if (typeof body.password !== 'string' || !passwordRegex.test(body.password)) {
    errors.push('La contraseña es requerida y debe tener al menos 8 caracteres');
  }

  if (typeof body.firstName !== 'string' || !nameRegex.test(body.firstName.trim())) {
    errors.push('El nombre es requerido');
  }

  if (typeof body.lastName !== 'string' || !nameRegex.test(body.lastName.trim())) {
    errors.push('El apellido es requerido');
  }

  if (!phoneEmpty) {
    if (typeof body.phone !== 'string' || !phoneRegex.test(body.phone.trim())) {
      errors.push('El telefono debe ser un numero valido de 10 digitos'); 
    }
  }

  return errors;
}

export const loginUser = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body ?? {};

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Email y contraseña son requeridos' });
    }

    const emailTrimmed = email.trim().toLowerCase();
    
    const user = await prisma.user.findUnique({
      where: {
        email: emailTrimmed,
      }
    });

    if (!user) {
      return res.status(401).json({ message: 'Credenciales invalidas' });
    }
    // Verificar si la cuenta está bloqueada
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingTime = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000); // tiempo restante en minutos
      return res.status(429).json({ message: `Cuenta bloqueada. Intente de nuevo en ${remainingTime} minutos.` });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    let failedLoginAttempts = user.failedLoginAttempts ?? 0;

    // Si la cuenta estaba bloqueada pero el tiempo de bloqueo ha pasado, restablecer los intentos fallidos y desbloquear la cuenta
    if (user.lockedUntil && user.lockedUntil <= new Date()) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: 0,
          lockedUntil: null,
        }
      });
      failedLoginAttempts = 0; // Reiniciar los intentos fallidos
    }

    if (!isValidPassword) {
      const updatedFailedAttempts = failedLoginAttempts + 1;
      const lockedUntil = new Date(Date.now() + 15 * 60 * 1000 ); // 15 minutos de bloqueo
      const shouldLockAccount = updatedFailedAttempts >= 5;
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: updatedFailedAttempts,
          ...shouldLockAccount && { lockedUntil: lockedUntil },
        }
      })

      return res.status(401).json({ message: 'Credenciales invalidas' });
    }
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
      }
    });

    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1h' });
    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 60 * 60 * 1000 });
    
    res.status(200).json({ 
      message: 'Inicio de sesion exitoso', 
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
      }
    });

  } catch (err) {
    console.error('Error al iniciar sesion:', err);
    res.status(500).json({ message: 'Error al iniciar sesion' });
  }
}

export const getMe = async (req: Request, res: Response) => {
  const { id } = req.user ?? {};
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        role: true,
      }
    });
    
    if (!user) {
      return res.status(401).json({ message: 'Usuario no encontrado' });
    }

    res.status(200).json({
      message: 'Datos del usuario obtenidos exitosamente',
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
      }

    });

  } catch (err) {
    console.error('Error al obtener los datos del usuario:', err);
    res.status(500).json({ message: 'Error al obtener los datos del usuario' });
  }
}

export const logoutUser = (_req: Request, res: Response) => {
  try {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production'
    });

    res.status(200).json({ message: 'Cierre de sesión exitoso!' });
  } catch (err) {
    console.error('Error al cerrar sesión: ', err);
    res.status(500).json({ message: 'Error al cerrar sesión' });
  }
}